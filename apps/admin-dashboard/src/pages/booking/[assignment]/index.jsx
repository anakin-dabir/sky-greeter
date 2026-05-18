import { useGetConciergesToAssignQuery } from "@ui/api";
import { Container, CustomRowTable, EmptyContent, MainHeadingAndCTA, RootContainer } from "@ui/components";
import { usePaginate, usePagination } from "@ui/hooks";
import { useParams } from "react-router";
import { ConciergeAssignmentCard } from "./components/ConciergeAssignmentCard";
import { useLocation } from "react-router";

export function BookingAssignmentPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const queryArgs = state?.queryArgs || null;

  const { page, pageSet, rowsPerPage, rowsPerPageSet } = usePagination({ defaultRowsPerPage: 8 });
  const { data, isLoading, isFetching } = useGetConciergesToAssignQuery({
    limit: rowsPerPage,
    page,
  });
  const { data: concierges, pagination } = usePaginate({ isLoading, data });

  return (
    <RootContainer>
      <MainHeadingAndCTA heading="Assign Concierge" description="Select concierge for this assignment" backButton backButtonHref="/booking" />

      <Container className="bg-linear-to-b from-white via-25% via-white-bg to-white-bg">
        <CustomRowTable
          items={concierges}
          pagination={pagination}
          isLoading={isLoading || isFetching}
          page={page}
          pageSet={pageSet}
          searchFilterKeys={["firstName lastName"]}
          searchFilterItemPlaceholder="name"
          searchFilterContainerClassName="first:[&>div]:max-w-full"
          containerClassName="grid md:grid-cols-2 xl:grid-cols-3 gap-8 overflow-x-hidden bg-transparent"
          emptyContent={<EmptyContent heading="No Concierge found" />}
          customRow={item => <ConciergeAssignmentCard user={item} bookingId={id} queryArgs={queryArgs} />}
        />
      </Container>
    </RootContainer>
  );
}
