import { z } from "zod";
import { schema } from "../shared/validate";
import { istDate } from "../shared/sources";
import { evaluate } from "../shared/evaluate";
import { capability, endpoint, type Event } from "./http";
const result = endpoint("evaluate", (body) =>
  evaluate(
    z.strictObject({ answers: schema }).parse(body).answers,
    istDate(new Date()),
  ),
);
const health = endpoint("health", capability);
export const handler = (event: Event) =>
  event.rawPath === "/api/health" ? health(event) : result(event);
