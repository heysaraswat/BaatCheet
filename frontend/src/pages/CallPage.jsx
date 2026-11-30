import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  CallingState,
  CallControls,
  SpeakerLayout,
  StreamCall,
  StreamTheme,
  StreamVideo,
  StreamVideoClient,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import toast from "react-hot-toast";
import PageLoader from "../components/PageLoader.jsx";
import useAuthUser from "../hooks/useAuthUser.js";
import { getStreamToken } from "../lib/api.js";
import { getProfileAvatarUrl } from "../lib/avatars.js";
import "@stream-io/video-react-sdk/dist/css/styles.css";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

const isMobileDevice = () => {
  if (typeof navigator === "undefined") return false;
  return Boolean(navigator.userAgentData?.mobile
    || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent)));
};

const CallPage = () => {
  const { id: callId } = useParams();
  const navigate = useNavigate();
  const { authUser, isLoading: isAuthLoading } = useAuthUser();
  const isMobile = isMobileDevice();
  const [client, setClient] = useState(null);
  const [call, setCall] = useState(null);
  const [isConnecting, setIsConnecting] = useState(true);
  const [connectionError, setConnectionError] = useState("");
  const tokenQuery = useQuery({
    queryKey: ["streamToken"],
    queryFn: getStreamToken,
    enabled: Boolean(authUser),
    retry: false,
  });

  useEffect(() => {
    let active = true;
    let videoClient;
    let callInstance;

    const joinCall = async () => {
      if (tokenQuery.isError) {
        setConnectionError("Could not retrieve call access. Please sign in again and retry.");
        setIsConnecting(false);
        return;
      }
      if (!tokenQuery.data?.token || !authUser || !callId) return;
      if (!STREAM_API_KEY) {
        setConnectionError("Video calls are not configured. Set VITE_STREAM_API_KEY in the frontend environment.");
        setIsConnecting(false);
        return;
      }

      try {
        videoClient = new StreamVideoClient({
          apiKey: STREAM_API_KEY,
          user: {
            id: authUser._id,
            name: authUser.fullName,
            image: getProfileAvatarUrl(authUser.profilePic, authUser._id),
          },
          token: tokenQuery.data.token,
        });
        callInstance = videoClient.call("default", callId);
        await callInstance.join({ create: true });
        if (!active) {
          await callInstance.leave();
          await videoClient.disconnectUser();
          return;
        }
        setClient(videoClient);
        setCall(callInstance);
      } catch (error) {
        console.error("Could not join video call:", error);
        if (callInstance) {
          try {
            await callInstance.leave();
          } catch (cleanupError) {
            console.error("Could not leave the failed call:", cleanupError);
          }
        }
        if (videoClient) {
          try {
            await videoClient.disconnectUser();
          } catch (cleanupError) {
            console.error("Could not disconnect the failed call client:", cleanupError);
          }
        }
        if (active) {
          setConnectionError("Could not join the call. Check your connection and try again.");
          toast.error("Could not join the call. Please try again.");
        }
      } finally {
        if (active) setIsConnecting(false);
      }
    };

    void joinCall();
    return () => {
      active = false;
      void (async () => {
        if (callInstance) {
          try {
            await callInstance.leave();
          } catch (error) {
            console.error("Could not leave the video call:", error);
          }
        }
        if (videoClient) {
          try {
            await videoClient.disconnectUser();
          } catch (error) {
            console.error("Could not disconnect the video client:", error);
          }
        }
      })();
    };
  }, [authUser, callId, tokenQuery.data?.token, tokenQuery.isError]);

  if (isAuthLoading || isConnecting) return <PageLoader />;
  if (connectionError || !client || !call) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p role="alert" className="text-error">{connectionError || "Could not initialize the call."}</p>
        <button type="button" className="btn btn-primary !text-white" onClick={() => navigate("/")}>Back to home</button>
      </main>
    );
  }

  return (
    <main
      className="call-page flex h-dvh min-h-0 items-center justify-center overflow-hidden bg-base-200 p-2 sm:p-4"
      data-mobile-device={isMobile}
    >
      <div className="h-full min-h-0 w-full max-w-6xl">
        <StreamVideo client={client}>
          <StreamCall call={call}>
            <CallContent isMobile={isMobile} />
          </StreamCall>
        </StreamVideo>
      </div>
    </main>
  );
};

const CallContent = ({ isMobile }) => {
  const { useCallCallingState } = useCallStateHooks();
  const callingState = useCallCallingState();
  const navigate = useNavigate();

  useEffect(() => {
    if (callingState === CallingState.LEFT) navigate("/");
  }, [callingState, navigate]);

  return (
    <StreamTheme style={{ color: "var(--str-video__text-color1, #fff)", height: "100%" }}>
      <SpeakerLayout />
      <CallControls />
      {isMobile && (
        <p className="px-3 pb-2 text-center text-sm text-base-content/70" role="status">
          Screen sharing is available in desktop browsers only. Join this call from a laptop or desktop to share your screen.
        </p>
      )}
    </StreamTheme>
  );
};

export default CallPage;
