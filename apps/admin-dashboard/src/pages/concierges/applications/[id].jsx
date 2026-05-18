// apps/admin-dashboard/src/pages/concierges/applications/[id].jsx

import { useMemo } from "react";
import { useParams, useNavigate } from "react-router";
import dayjs from "@ui/lib/dayjs";
import { DATE_FORMATS } from "@config";

import {
    Container,
    MainHeadingAndCTA,
    RootContainer,
    ThemeButton,
    StatusChip,
} from "@ui/components";

import {
    useGetConciergeApplicationsQuery,
    useApproveConciergeApplicationMutation,
    useRejectConciergeApplicationMutation,
} from "@ui/api";

export default function ConciergeApplicationDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const { data, isLoading } = useGetConciergeApplicationsQuery();
    const applications = data?.data || [];

    const application = useMemo(
        () => applications.find(app => app._id === id),
        [applications, id]
    );

    const [approveConcierge, { isLoading: isApproving }] =
        useApproveConciergeApplicationMutation();
    const [rejectConcierge, { isLoading: isRejecting }] =
        useRejectConciergeApplicationMutation();

    const isProcessing = isApproving || isRejecting;
    const isActionDisabled =
        !application || application.status !== "PENDING" || isProcessing;

    const handleApprove = async () => {
        if (!application || application.status !== "PENDING") return;

        try {
            await approveConcierge({ id: application._id }).unwrap();
            navigate("/concierges/applications");
        } catch (err) {
            console.error("Approve failed", err);
        }
    };

    const handleReject = async () => {
        if (!application || application.status !== "PENDING") return;

        // In future we can add rejection reason here
        try {
            await rejectConcierge({ id: application._id }).unwrap();
            navigate("/concierges/applications");
        } catch (err) {
            console.error("Reject failed", err);
        }
    };

    if (isLoading) {
        return (
            <RootContainer>
                <MainHeadingAndCTA
                    backButton
                    backButtonHref="/concierges/applications"
                    heading="Concierge Application"
                    description="Loading application details..."
                />
            </RootContainer>
        );
    }

    if (!application) {
        return (
            <RootContainer>
                <MainHeadingAndCTA
                    backButton
                    backButtonHref="/concierges/applications"
                    heading="Concierge Application"
                    description="Application not found or no longer available."
                />
                <Container>
                    <p className="text-gray-600">
                        We could not find any application with this ID.
                    </p>
                </Container>
            </RootContainer>
        );
    }

    return (
        <RootContainer>
            <MainHeadingAndCTA
                backButton
                backButtonHref="/concierges/applications"
                heading="Concierge Application"
                description="Review the applicant details before approving or rejecting."
            />

            <Container heading="Application Details">
                {/* Top row: name, email, status */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800">
                            {application.firstName} {application.lastName}
                        </h2>
                        <p className="text-gray-500">{application.email}</p>
                        <p className="text-gray-500">{application.phoneNo}</p>
                    </div>

                    <div className="flex flex-col items-start md:items-end gap-2">
                        <StatusChip status={application.status} />
                        <p className="text-sm text-gray-500">
                            Submitted on{" "}
                            {dayjs(application.createdAt).format(DATE_FORMATS.GLOBAL)}
                        </p>
                        {application.reviewedAt && (
                            <p className="text-sm text-gray-500">
                                Reviewed on{" "}
                                {dayjs(application.reviewedAt).format(DATE_FORMATS.GLOBAL)}
                            </p>
                        )}
                    </div>
                </div>

                {/* Address + SSN + Notes */}
                <div className="grid gap-6 md:grid-cols-2 mb-8">
                    <div className="space-y-2">
                        <h3 className="font-semibold text-gray-800">Personal Details</h3>
                        <p className="text-sm text-gray-600">
                            <span className="font-medium">Phone:</span>{" "}
                            {application.phoneNo || "—"}
                        </p>
                        <p className="text-sm text-gray-600">
                            <span className="font-medium">SSN:</span>{" "}
                            {application.ssn || "—"}
                        </p>
                    </div>

                    <div className="space-y-2">
                        <h3 className="font-semibold text-gray-800">Address</h3>
                        <p className="text-sm text-gray-600">
                            <span className="font-medium">City:</span>{" "}
                            {application.city || "—"}
                        </p>
                        <p className="text-sm text-gray-600">
                            <span className="font-medium">Country:</span>{" "}
                            {application.country || "—"}
                        </p>
                        <p className="text-sm text-gray-600">
                            <span className="font-medium">Address:</span>{" "}
                            {application.address || "—"}
                        </p>
                    </div>
                </div>

                {application.notes && (
                    <div className="mb-8">
                        <h3 className="font-semibold text-gray-800 mb-2">Notes</h3>
                        <p className="text-sm text-gray-700 whitespace-pre-line">
                            {application.notes}
                        </p>
                    </div>
                )}

                {/* Images */}
                <div className="grid gap-6 md:grid-cols-3 mb-10">
                    {application.profileImage && (
                        <div>
                            <h3 className="font-semibold text-gray-800 mb-2">
                                Profile Image
                            </h3>
                            <img
                                src={application.profileImage}
                                alt="Profile"
                                className="rounded-lg border object-cover w-full max-h-64"
                            />
                        </div>
                    )}

                    {application.licenseFront && (
                        <div>
                            <h3 className="font-semibold text-gray-800 mb-2">
                                License (Front)
                            </h3>
                            <img
                                src={application.licenseFront}
                                alt="License front"
                                className="rounded-lg border object-cover w-full max-h-64"
                            />
                        </div>
                    )}

                    {application.licenseBack && (
                        <div>
                            <h3 className="font-semibold text-gray-800 mb-2">
                                License (Back)
                            </h3>
                            <img
                                src={application.licenseBack}
                                alt="License back"
                                className="rounded-lg border object-cover w-full max-h-64"
                            />
                        </div>
                    )}
                </div>

                {/* Actions Section */}
                <div className="mt-10">

                    {/* If application is already processed → show status message */}
                    {application.status !== "PENDING" ? (
                        <div className="p-4 rounded-lg bg-gray-100 border text-gray-700 text-sm">
                            {application.status === "APPROVED" ? (
                                <>
                                    <strong>This application was approved</strong>
                                    {application.reviewedAt && (
                                        <> on {dayjs(application.reviewedAt).format(DATE_FORMATS.GLOBAL)}</>
                                    )}
                                    .
                                </>
                            ) : (
                                <>
                                    <strong>This application was rejected</strong>
                                    {application.reviewedAt && (
                                        <> on {dayjs(application.reviewedAt).format(DATE_FORMATS.GLOBAL)}</>
                                    )}
                                    .
                                </>
                            )}
                        </div>
                    ) : (
                        /* If PENDING → show action buttons */
                        <div className="flex flex-wrap gap-4 justify-end">

                            {/* Reject Button (red) */}
                            <button
                                onClick={handleReject}
                                disabled={isRejecting}
                                className="
          flex items-center justify-center gap-2
          bg-red-600 hover:bg-red-700
          disabled:opacity-50 disabled:cursor-not-allowed
          text-white text-sm font-medium
          px-6 py-2 rounded-full shadow-sm transition
          min-w-[180px]
        "
                            >
                                {isRejecting ? "Processing..." : "Reject Application"}
                            </button>

                            {/* Approve Button (green) */}
                            <button
                                onClick={handleApprove}
                                disabled={isApproving}
                                className="
          flex items-center justify-center gap-2
          bg-green-500 hover:bg-green-600
          disabled:opacity-50 disabled:cursor-not-allowed
          text-white text-sm font-medium
          px-6 py-2 rounded-full shadow-sm transition
          min-w-[220px]
        "
                            >
                                {isApproving ? "Processing..." : "Approve & Create Concierge"}
                            </button>
                        </div>
                    )}
                </div>

            </Container>
        </RootContainer>
    );
}
