import { Mail } from "lucide-react";
import { Container, EmptyContent, Spinner, ThemeButton } from "../../../components";
import { Link } from "react-router";

export function EmptyChatState({ userDashboard, loading = false, errorMode = false }) {
  return (
    <Container className={!errorMode && "max-lg:hidden"}>
      <div className="h-full w-full flex flex-col items-center justify-center gap-4">
        {loading ? (
          <Spinner />
        ) : (
          <>
            <div className="w-20 h-20 bg-default-100 rounded-full flex items-center justify-center">
              <Mail size={40} className="text-gray-500" />
            </div>
            <EmptyContent heading="Your Messages" description="Select a conversation from the left to start chatting" />
            {errorMode && (
              <ThemeButton size="lg" as={Link} replace={true} to={(userDashboard ? "/dashboard" : "") + "/chat"} className="lg:hidden w-fit">
                Go back to Inbox
              </ThemeButton>
            )}
          </>
        )}
      </div>
    </Container>
  );
}
