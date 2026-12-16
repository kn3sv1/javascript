// An error that knows which HTTP status to send
// throw new HttpError(401, "Please log in") -> the router shows the error page
export class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}
