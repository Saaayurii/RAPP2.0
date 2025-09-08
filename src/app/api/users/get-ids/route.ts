
import { prisma, safeQuery } from "../../../../lib/prisma";
import { NextResponse } from "next/server";

export var POST = function(request: Request): Promise<NextResponse<{ userIds: string[] } | { error: string }>> {
  return new Promise<any>(function(resolve) {
    resolve(request.json());
  }).then(function(body: any): Promise<NextResponse<{ userIds: string[] } | { error: string }>> | NextResponse<{ error: string }> {
    console.log("Request body in get-ids API:", body);
    var emails = body.emails as string[];

    return !emails || !Array.isArray(emails)
      ? NextResponse.json({ error: "Invalid request body" }, { status: 400 })
      : safeQuery(function() {
          return prisma.user.findMany({
            where: {
              email: { in: emails },
            },
            select: {
              id: true,
            },
          });
        }).then(function(users) {
          var userIds = users.map(function(user: any) {
            return user.id;
          });
          console.log("User IDs found:", userIds);
          return Promise.resolve(NextResponse.json({ userIds: userIds }));
        });
  }).catch(function(error): NextResponse<{ error: string }> {
    console.error("Error in get-ids API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  });
};
