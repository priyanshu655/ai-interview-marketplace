import { describe, test, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import jwt from "jsonwebtoken";

import app from "../app.js";
import User from "../models/user.mode.js";
import Interview from "../models/interview.model.js";

describe("Submit Interview Answer", () => {

  let token;
  let user;
  let interview;

  beforeEach(async () => {

    user = await User.create({
      name: "Priyanshu",
      email: "submit@test.com",
      credits: 100,
    });

    token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET
    );

    interview = await Interview.create({
      userId: user._id,
      role: "MERN Developer",
      experience: "Fresher",
      mode: "Technical",
      questions: [
        {
          question: "Explain Express.js",
          difficulty: "easy",
          timeLimit: 60,
        },
      ],
    });

  });

  test("should submit answer successfully", async () => {

    const res = await request(app)
      .post("/api/interview/submit-answer")
      .set("Cookie", [`token=${token}`])
      .send({
        interviewId: interview._id,
        questionIndex: 0,
        answer: "Express is a Node.js framework.",
        timeTaken: 30,
      });

    expect(res.statusCode).toBe(200);

    const updated = await Interview.findById(interview._id);

    expect(updated.questions[0].answer)
      .toBe("Express is a Node.js framework.");

    expect(updated.questions[0].feedback).toBeTruthy();

    expect(updated.questions[0].score).toBeGreaterThanOrEqual(0);
    expect(updated.questions[0].score).toBeLessThanOrEqual(10);

    expect(updated.questions[0].confidence).toBeGreaterThanOrEqual(0);
    expect(updated.questions[0].confidence).toBeLessThanOrEqual(10);

    expect(updated.questions[0].communication).toBeGreaterThanOrEqual(0);
    expect(updated.questions[0].communication).toBeLessThanOrEqual(10);

    expect(updated.questions[0].correctness).toBeGreaterThanOrEqual(0);
    expect(updated.questions[0].correctness).toBeLessThanOrEqual(10);

  });

});