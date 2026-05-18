import { ReactNode, useLayoutEffect } from "react";
import { useNavigation } from "expo-router";

interface Props {
  header: ReactNode;
}

export function useScreenHeader({ header }: Props) {
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => header,
    });
  }, [navigation, header]);
}
