import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { AppState, Platform } from "react-native";
import { endLocalSession } from "./session-lifecycle";
import { boundedAuthFetch } from "./auth-fetch";
import * as SecureStore from "expo-secure-store";
import { createClient, type Session } from "@supabase/supabase-js";
import {
  MOBILE_SHOWROOM_MEDIA_TYPE,
  type Locale,
  type Shop,
  type Offering,
} from "@africmade/contracts";
import { PUBLIC_ORIGIN } from "./public-origin";
import { credentialStorageKeys } from "./credential-storage-keys";
import {useResourceLoad} from './use-resource-load';
import {examplePreferenceKey,hidesExamples,type ExampleVisibility} from '../../../lib/example-visibility';
import { createUiText, languageNames, locales, enabledLocales, localeCookie, parseLocale } from "../../../lib/i18n/core";
import am from "../../../lib/i18n/messages/am.json";
import om from "../../../lib/i18n/messages/om.json";
import so from "../../../lib/i18n/messages/so.json";
import ti from "../../../lib/i18n/messages/ti.json";
export { languageNames, locales, enabledLocales };
export const API = PUBLIC_ORIGIN;
const memory = new Map<string, string>();
export const secure = {
  getItem: async (key: string) =>
    Platform.OS === "web"
      ? memory.get(key) || null
      : SecureStore.getItemAsync(key),
  setItem: async (key: string, value: string) => {
    if (Platform.OS === "web") memory.set(key, value);
    else await SecureStore.setItemAsync(key, value);
  },
  removeItem: async (key: string) => {
    if (Platform.OS === "web") memory.delete(key);
    else await SecureStore.deleteItemAsync(key);
  },
};
// Only the display preference persists in a web browser. Auth retains its own storage.
async function readLanguage() {
  return Platform.OS === "web" ? window.localStorage.getItem(localeCookie) : secure.getItem(localeCookie);
}
async function rememberLanguage(language: Locale) {
  if (Platform.OS === "web") window.localStorage.setItem(localeCookie, language);
  else await secure.setItem(localeCookie, language);
}
const authUrl = process.env.EXPO_PUBLIC_SUPABASE_URL,
  authKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const credentialKeys = credentialStorageKeys(typeof __DEV__ !== "undefined" && __DEV__, API, authUrl);
export const ownerStorageKey = credentialKeys.owner;
export const transportStorageKey = credentialKeys.transport;
export const auth =
  authUrl && authKey
    ? createClient(authUrl, authKey, {
        global: { fetch: boundedAuthFetch() },
        auth: {
          storage: secure,
          storageKey: ownerStorageKey,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      })
    : null;
export class ApiFailure extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
  }
}
export async function request<T>(
  path: string,
  options: {
    body?: unknown;
    form?: FormData;
    token?: string;
    buyingToken?: string;
    signal?: AbortSignal;
  } = {},
): Promise<T> {
  const headers: Record<string, string> = { Accept: MOBILE_SHOWROOM_MEDIA_TYPE };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  if (options.buyingToken)
    headers["X-Suqpage-Buying-Session"] = options.buyingToken;
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  const abort = () => controller.abort();
  options.signal?.addEventListener("abort", abort);
  try {
    const r = await fetch(`${API}/api/mobile/v1/${path}`, {
      method: options.body !== undefined || options.form ? "POST" : "GET",
      headers,
      body:
        options.form ||
        (options.body !== undefined ? JSON.stringify(options.body) : undefined),
      signal: controller.signal,
    });
    const value = await r.json();
    if (!r.ok)
      throw new ApiFailure(
        value.error || "Please try again.",
        r.status,
        value.code,
      );
    return value as T;
  } catch(error) {
    if(error instanceof ApiFailure)throw error;
    throw new ApiFailure('Unable to connect. Please try again.',0);
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener("abort", abort);
  }
}
export type BasketItem = {
  product: Offering;
  quantity: string;
  options: Record<string, string>;
};
type Runtime = {
  exampleVisibility: ExampleVisibility & {ready:boolean};
  session: Session | null;
  ready: boolean;
  authIssue: string;
  logoutIssue: boolean;
  logoutPending: boolean;
  authRetryAvailable: boolean;
  retryAuth: () => void;
  clearAuthIssue: () => void;
  requestAccountEntry: () => void;
  cancelAccountEntry: () => void;
  accountEntryReady: boolean;
  consumeAccountEntry: () => void;
  locale: Locale;
  setLocale: (v: Locale) => void;
  t: ReturnType<typeof createUiText>;
  // One-release migration bridge for already-open clients. Public screens use
  // useBusinessInquiry; they never write a new single-business basket here.
  basket: { shop: Shop; items: BasketItem[] } | null;
  setBasket: React.Dispatch<React.SetStateAction<Runtime["basket"]>>;
  signOut: () => Promise<void>;
  ownerRequest: <T>(
    path: string,
    body?: unknown,
    form?: FormData,
  ) => Promise<T>;
};
const Context = createContext<Runtime | null>(null);
export function RuntimeProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null),
    [candidate, setCandidate] = useState<Session | null>(null),
    [authIssue, setAuthIssue] = useState(""),
    [logoutState, setLogoutState] = useState<"pending" | "failed" | null>(null),
    [validationRevision, setValidationRevision] = useState(0),
    [accountEntryActor, setAccountEntryActor] = useState<string | null>(null),
    [ready, setReady] = useState(!auth),
    [locale, setLanguage] = useState<Locale>("en"),
    [basket, setBasket] = useState<Runtime["basket"]>(null);
  const logoutFence = useRef(false), logoutTask = useRef<Promise<void> | null>(null);
  const languageWasChosen = useRef(false);
  const [hideExamples,setHiddenExamples] = useState(false);
  const [examplesReady,setExamplesReady] = useState(false);
  const examplesWereChosen = useRef(false);
  const exampleWrite = useRef(Promise.resolve());
  useEffect(()=>{
    let active=true;
    const read=async()=>Platform.OS==='web'?window.localStorage.getItem(examplePreferenceKey):secure.getItem(examplePreferenceKey);
    read().then(value=>{if(active&&!examplesWereChosen.current)setHiddenExamples(hidesExamples(value));})
      .catch(()=>{}).finally(()=>{if(active)setExamplesReady(true);});
    return ()=>{active=false;};
  },[]);
  function setHideExamples(hidden:boolean) {
    examplesWereChosen.current=true;
    setHiddenExamples(hidden);
    setExamplesReady(true);
    const store=async()=>{
      if(Platform.OS==='web')window.localStorage.setItem(examplePreferenceKey,hidden?'1':'0');
      else await secure.setItem(examplePreferenceKey,hidden?'1':'0');
    };
    exampleWrite.current=exampleWrite.current.then(store).catch(()=>{});
  }
  const accountEntryRequested = useRef(false);
  const requestAccountEntry = useCallback(() => {accountEntryRequested.current = true;}, []);
  const cancelAccountEntry = useCallback(() => {accountEntryRequested.current = false;}, []);
  const consumeAccountEntry = useCallback(() => setAccountEntryActor(null), []);
  useEffect(() => {
    let active = true;
    readLanguage().then((v) => {
      if (active && !languageWasChosen.current) setLanguage(parseLocale(v));
    }).catch(() => {});
    auth?.auth.getSession().then(({ data }) => {
      if (active && !logoutFence.current) {
        setCandidate(data.session);
        setReady(!data.session);
      }
    }).catch(() => { if(active){setSession(null);setReady(true);} });
    const sub = auth?.auth.onAuthStateChange((_e, s) => {
      // Never await Auth or API work inside this callback: Supabase holds its lock.
      if (logoutFence.current) return;
      setCandidate(s);
      if(!s)accountEntryRequested.current=false;
      setAccountEntryActor(actor=>actor===s?.user.id?actor:null);
      setSession(current=>current?.user.id===s?.user.id?current:null);
      setReady(!s);
    });
    const app = AppState.addEventListener("change", (s) => {
      if (s === "active") {
        if (logoutFence.current) return;
        auth?.auth.startAutoRefresh();
        setValidationRevision(v => v + 1);
      }
      else auth?.auth.stopAutoRefresh();
    });
    return () => {
      active = false;
      sub?.data.subscription.unsubscribe();
      app.remove();
    };
  }, []);
  const signOut = useCallback((preserveAuthIssue = false) => {
    if (logoutTask.current) return logoutTask.current;
    logoutFence.current = true;
    accountEntryRequested.current = false;setAccountEntryActor(null);
    setSession(null);setCandidate(null);setBasket(null);setReady(true);
    setLogoutState("pending");if (!preserveAuthIssue) setAuthIssue("");
    auth?.auth.stopAutoRefresh();
    const task = endLocalSession({
      signOut: async () => {
        const current=await auth?.auth.getSession();
        if(current?.data.session)try{await request('owner/attention',{token:current.data.session.access_token,body:{action:'unsubscribe'}});}catch{/* Local sign-out still clears private state if offline. Generic push may await revocation. */}
        const result = await auth?.auth.signOut({scope:'local'});
        if (result?.error) throw result.error;
      },
      clearPrivateState: () => {
        setSession(null);
        setCandidate(null);
        setBasket(null);
      },
      removeStoredSession: () => secure.removeItem(ownerStorageKey),
    }).then(() => {
      logoutFence.current = false;
      setLogoutState(null);if (!preserveAuthIssue) setAuthIssue("");
      auth?.auth.startAutoRefresh();
    }).catch(() => {
      setLogoutState("failed");
      setAuthIssue("Unable to connect. Please try again.");
      throw new ApiFailure("Unable to connect. Please try again.", 0);
    }).finally(() => {logoutTask.current = null;});
    logoutTask.current = task;
    return task;
  }, []);
  useEffect(() => {
    if (!candidate) return;
    let current = true;
    const controller = new AbortController();
    setReady(false);
    request("session", {token: candidate.access_token, signal: controller.signal})
      .then(() => {
        if (current && !logoutFence.current) {
          setSession(candidate);setAuthIssue("");
          if(accountEntryRequested.current){accountEntryRequested.current=false;setAccountEntryActor(candidate.user.id);}
        }
      })
      .catch(async error => {
        if (!current || logoutFence.current) return;
        setSession(null);
        const denied = error instanceof ApiFailure && (error.status === 401 ||
          error.code === "staff_web_only" || error.code === "owner_only");
        if(denied){accountEntryRequested.current=false;setAccountEntryActor(null);}
        setAuthIssue(error instanceof ApiFailure && error.status === 403
          ? "Staff accounts sign in on the website."
          : denied ? "Sign in to AfricMade." : "Unable to connect. Please try again.");
        if (denied) await signOut(true).catch(() => {});
      })
      .finally(() => {if (current) setReady(true);});
    return () => {current = false;controller.abort();};
  }, [candidate, validationRevision, signOut]);
  const ownerRequest = useCallback(
    async <T,>(path: string, body?: unknown, form?: FormData) => {
      if (logoutFence.current) throw new ApiFailure("Sign in to AfricMade.", 401);
      if (!auth) throw new ApiFailure("Sign-in is not configured.", 503);
      const { data } = await auth.auth.getSession();
      if (logoutFence.current) throw new ApiFailure("Sign in to AfricMade.", 401);
      if (!data.session) throw new ApiFailure("Sign in to AfricMade.", 401);
      try {
        return await request<T>(path, { body, form, token: data.session.access_token });
      } catch (error) {
        if (error instanceof ApiFailure && (error.code === "staff_web_only" || error.code === "owner_only")) {
          setAuthIssue("Staff accounts sign in on the website.");
          await signOut(true).catch(() => {});
        }
        throw error;
      }
    },
    [signOut],
  );

  return (
    <Context.Provider
      value={{
        exampleVisibility:{hideExamples,setHideExamples,ready:examplesReady},
        session,
        ready,
        authIssue,
        logoutIssue: logoutState === "failed",
        logoutPending: logoutState === "pending",
        authRetryAvailable: Boolean(candidate && authIssue),
        retryAuth: () => setValidationRevision(v => v + 1),
        clearAuthIssue: () => {if (!logoutFence.current) setAuthIssue("");},
        requestAccountEntry,
        cancelAccountEntry,
        accountEntryReady: accountEntryActor !== null && accountEntryActor === session?.user.id,
        consumeAccountEntry,
        locale,
        setLocale: (v) => {
          const next = parseLocale(v);
          languageWasChosen.current = true;
          setLanguage(next);
          void rememberLanguage(next).catch(() => {});
        },
        t: createUiText({ en: {}, am, om, so, ti }[locale]),
        basket,
        setBasket,
        signOut,
        ownerRequest,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useApp() {
  const v = useContext(Context);
  if (!v) throw Error("Missing runtime");
  return v;
}
export function useLoad<T>(
  loader: () => Promise<T>,
  deps: React.DependencyList = [],
  refreshOnFocus = false,
  enabled = true,
) {
  const runtime=useContext(Context);
  return useResourceLoad(loader,[API,runtime?.session?.user.id??null,Boolean(runtime?.logoutPending||runtime?.logoutIssue),...deps],refreshOnFocus,enabled);
}
export const mediaUrl = (ref: string) =>
  /^(https?:|file:|blob:|data:)/.test(ref) ? ref : `${API}${ref}`;
