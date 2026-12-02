import { evaluate, parse } from "groq-js";
import { documents } from "./documents.js";

export async function fixtureQuery(query, params = {}, dataset = documents) {
  const value = await evaluate(parse(query, { params }), { dataset, params });
  return value.get();
}
