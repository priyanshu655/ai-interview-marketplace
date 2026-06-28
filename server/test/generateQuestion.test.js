import { jest, describe, test, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app.js";
import User from "../models/user.mode.js";
import Interview from "../models/interview.model.js";



jest.mock("../services/openRouter.service.js", () => ({
  askAi: jest.fn(async () => {
    return `What is Express?
What is Middleware?
What is JWT?
What is MongoDB?
How does Node.js work?`;
  }),
}));

describe("Generate Interview Questions", () => {

  let token;
  let user;

  beforeEach(async () => {

    user = await User.create({
      name: "Priyanshu",
      email: "test@gmail.com",
      credits: 100,
    });

    token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET
    );

  });

  test("should generate five interview questions", async () => {

    const res = await request(app)
      .post("/api/interview/generate-questions")
      .set("Cookie", [`token=${token}`])
      .send({
        role: "MERN Developer",
        experience: "Fresher",
        mode: "Technical",
        resumeText: "Node React MongoDB",
        projects: ["Interview AI"],
        skills: ["Node", "React"],
      });

    expect(res.statusCode).toBe(200);

    expect(res.body.questions).toHaveLength(5);

    const updatedUser = await User.findById(user._id);

    expect(updatedUser.credits).toBe(50);

    const interview = await Interview.findOne({
      userId: user._id,
    });

    expect(interview).not.toBeNull();

  });

});