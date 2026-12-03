import {usePublicScrollInset} from '../../src/public-scroll-inset';
import React, { useEffect } from "react";
import { ScrollView } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useIsFocused } from '@react-navigation/native';
import { PUBLIC_ORIGIN } from '../../src/public-origin';
import { Screen } from "../../src/ui";
import { ShowroomContent } from "../../src/ShowroomContent";
import {CatalogSafety} from '../../src/CatalogSafety';
import ResourceLoading from '../../src/ResourceLoading';
import {usePublicShop} from '../../src/use-public-shop';
export default function Showroom() {
  const bottomInset=usePublicScrollInset();
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const load = usePublicShop(handle);
  const focused = useIsFocused();
  const visibleHandle = !load.loading && !load.error && load.data?.handle === handle ? handle : undefined;
  useEffect(() => {
    if (!focused || !visibleHandle) return;
    void fetch(`${PUBLIC_ORIGIN}/api/analytics/network-visit`, {
      method: 'POST',
      credentials: 'omit',
      body: new URLSearchParams({ handle: visibleHandle }).toString(),
    }).catch(() => undefined);
  }, [focused, visibleHandle]);
  return <Screen scroll={false}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingBottom:bottomInset}}>
      <ResourceLoading load={load} variant="showroom"/>
      {load.data && <CatalogSafety key={handle} business={load.data}>{listingOptions=><ShowroomContent shop={load.data!} catalogReady={!load.loading&&!load.error} listingOptions={listingOptions}/>}</CatalogSafety>}
    </ScrollView>
  </Screen>;
}
