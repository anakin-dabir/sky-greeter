import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useMeQuery } from "../api";
import { setLoading, loginReducer, logoutReducer } from "../store/slice";

export function useAuth() {
  const dispatch = useDispatch();
  const { sessionValid, sessionInvalid, user } = useSelector(state => state.auth);

  const shouldSkipMe = sessionInvalid || sessionValid;
  const { data, isLoading, isFetching } = useMeQuery(undefined, {
    skip: shouldSkipMe,
  });

  useEffect(() => {
    if (shouldSkipMe) {
      dispatch(setLoading(false));
      return;
    }

    if (!isLoading && !isFetching) {
      if (data?.data) {
        dispatch(loginReducer({ user: data.data }));
        dispatch(setLoading(false));
      } else {
        dispatch(logoutReducer());
        dispatch(setLoading(false));
      }
    }
  }, [shouldSkipMe, data, isLoading, isFetching]);

  const loading = !shouldSkipMe && (isLoading || isFetching);

  return {
    user,
    loading,
    isAuthenticated: sessionValid,
  };
}
