import { useGetAllSessionsQuery } from "../../api";
import { MainHeadingAndCTA, RootContainer, Button, Container, Skeleton, PageLoader, EmptyContent, ShowChildren } from "../../components";
import { useDisclosure } from "../../hooks";
import { EndAllSessionsModal } from "./components/EndAllSessionsModal";
import { SessionCard } from "./components/SessionCard";

export function ActiveSessionsPage() {
  const { data, isLoading, isFetching } = useGetAllSessionsQuery();
  const sessions = data?.data || [];
  const loading = isLoading || isFetching;
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  return (
    <>
      <EndAllSessionsModal isOpen={isOpen} onOpenChange={onOpenChange} />
      <RootContainer>
        <MainHeadingAndCTA
          heading="Active Sessions"
          description="View and manage devices that are currently signed in to your account"
          backButton
          backButtonHref={-1}
        />

        <Container
          heading="Manage Active Sessions"
          description={
            <Skeleton loading={loading}>
              <div>You have {sessions.length} active sessions</div>
            </Skeleton>
          }
          button={
            <ShowChildren ef={!(sessions.length === 1 && sessions[0]?.current === true)}>
              <Button onClick={onOpen} disabled={loading} variant="bordered" color="default" className="border sm:!w-fit">
                End All Sessions
              </Button>
            </ShowChildren>
          }
        >
          {/* Sessions list */}
          {loading ? (
            <PageLoader />
          ) : sessions.length ? (
            <div className="flex flex-col gap-4">
              {sessions.map((s, index) => (
                <SessionCard key={index} {...s} />
              ))}
            </div>
          ) : (
            <div className="min-h-[350px] flex items-center justify-center">
              <EmptyContent heading="No Active Sessions" description="There are no active sessions" />
            </div>
          )}

          {/* Security tips */}
          <div className="mt-6 p-4 rounded-lg bg-[#F1F5F9] border border-gray-100">
            <h4 className="font-semibold text-xl text-black-main mb-2">Security Tips</h4>
            <ul className="text-sm text-black-heading list-disc ml-5 space-y-1">
              <li>If you see an unfamiliar device or location, end that session immediately</li>
              <li>Always sign out when using public or shared devices</li>
              <li>Enable two-factor authentication for added security</li>
              <li>Regularly review your active sessions</li>
            </ul>
          </div>
        </Container>
      </RootContainer>
    </>
  );
}
