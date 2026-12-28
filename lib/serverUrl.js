export const SERVER_URL =
  typeof window !== "undefined"
    ? "/backend"
    : (process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000").replace(
        /\/$/,
        ""
      );
