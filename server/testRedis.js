import redis from "./config/redis.js";

await redis.set("project", "AI Interview");

const value = await redis.get("project");

console.log(value);