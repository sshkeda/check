import { Data } from "effect";

class RequestRejected extends Data.TaggedError("RequestRejected") {}

export const rejectedRequest = () => new RequestRejected();
