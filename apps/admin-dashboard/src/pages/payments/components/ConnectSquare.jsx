import { useConnectSquareMutation, useDisconnectSquareMutation, useGetSquareStatusQuery, useLazyGetSquareAuthorizeUrlQuery } from "@ui/api";
import { Skeleton, ThemeButton } from "@ui/components";
import { callApi } from "@ui/utils";
import { Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

export function ConnectSquare() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [connecting, connectingSet] = useState(false);
  const [connectSquareFn] = useConnectSquareMutation();

  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const [redirection, redirectionSet] = useState(true);

  useEffect(() => {
    async function connectSquare({ code, state }) {
      connectingSet(true);
      await callApi(connectSquareFn, { code, state }, { serverSuccess: true, serverError: true }, null, () => {
        navigate("/payments");
        connectingSet(false);
      });
    }

    if (code && state) connectSquare({ code, state });
    else redirectionSet(false);
  }, [searchParams]);

  const { data, isLoading, isFetching } = useGetSquareStatusQuery({}, { skip: redirection });
  const loading = isLoading || isFetching;
  const { connected } = data || {};

  const [connect, { isLoading: gettingUrl }] = useLazyGetSquareAuthorizeUrlQuery();
  const [disconnect, { isLoading: disconnecting }] = useDisconnectSquareMutation();
  async function action() {
    const fn = connected ? disconnect : connect;
    await callApi(
      fn,
      {},
      { serverSuccess: connected, error: `Failed to ${connected ? "disconnect" : "connect to"} square account` },
      data => {
        if (!connected) {
          connectingSet(true);
          window.location.href = data.url;
        }
      },
      () => {
        if (connected) connectingSet(false);
      }
    );
  }

  return (
    <ThemeButton
      loading={gettingUrl || connecting || disconnecting}
      onClick={action}
      disabled={loading || connecting || disconnecting}
      size="lg"
      className={`w-full sm:w-fit ${connected && "bg-red-600!"}`}
      startContent={<Wallet size={20} />}
    >
      <Skeleton className="min-w-20!" loading={loading}>{connected ? "Disconnect Square" : "Connect Square"}</Skeleton>
    </ThemeButton>
  );
}
