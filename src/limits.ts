// Three photos plus a full chat history must fit the Worker's 2 MB body cap.
export const PHOTO_CHARS = 520_000;
// The whole request, as UTF-8 bytes, stays under this before it is sent.
export const BODY_BYTES = 1_990_000;
