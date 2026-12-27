import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "../../../../lib/auth";
import { ensureMongoConnected } from "../../../../lib/mongodb";

const handler = toNextJsHandler(auth);

export async function GET(req) {
  await ensureMongoConnected();
  return handler.GET(req);
}

export async function POST(req) {
  await ensureMongoConnected();
  return handler.POST(req);
}
