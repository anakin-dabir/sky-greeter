import { Container, EmptyContent, MainHeadingAndCTA, RootContainer, Input } from "@ui/components";
import { CustomerProfileCard } from "./components/CustomerProfileCard";
import { useEffect, useState } from "react";
import { useGetCustomerProfilesQuery } from "@ui/api";
import { usePaginate } from "@ui/hooks";
import { Search } from "lucide-react";

export function CustomersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data, isLoading, isFetching } = useGetCustomerProfilesQuery(
    {
      page: 1,
      limit: 100,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    },
    {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    }
  );

  const { data: users = [], pagination } = usePaginate({ data, isLoading });
  const total = pagination?.totalDocuments || 0;

  return (
    <RootContainer>
      <MainHeadingAndCTA heading="Customer Profiles" description="Manage customer information and booking history" />

      <Container className="bg-linear-to-b from-white via-25% via-white-bg to-white-bg">
        {/* Heading and Search */}
        <div className="mb-6 space-y-4">
          <h2 className="text-xl font-bold text-gray-900">All Customers ({total})</h2>

          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search"
            classNames={{
              input: "text-gray-900",
              inputWrapper: "bg-white border border-gray-200 rounded-xl h-12 pr-4"
            }}
            endContent={<Search size={20} className="text-gray-400" />}
          />
        </div>

        {/* Customer Cards Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {users.map((user) => (
            <CustomerProfileCard key={user._id} {...user} />
          ))}
        </div>

        {(isLoading || isFetching) && <div className="py-6 text-sm text-gray-500">Loading customers...</div>}

        {users.length === 0 && (
          <EmptyContent heading="No Customers found" />
        )}
      </Container>
    </RootContainer>
  );
}
