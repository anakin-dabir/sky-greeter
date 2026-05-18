let _twilio;
const loadTwilio = async () => {
  if (!_twilio) _twilio = (await import("twilio")).default;
  return _twilio;
};

export const generateCallToken = async (identity) => {
  const twilio = await loadTwilio();
  const { AccessToken } = twilio;
  const { VoiceGrant } = AccessToken;

  const token = new AccessToken(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_API_KEY,
    process.env.TWILIO_API_SECRET,
    { identity, ttl: 3600 }
  );

  token.addGrant(new VoiceGrant({
    outgoingApplicationSid: process.env.TWILIO_TWIML_APP_SID,
    incomingAllow: false,
  }));

  return token.toJwt();
};

export const buildDialTwiML = async (toPhoneNumber) => {
  const twilio = await loadTwilio();
  const { VoiceResponse } = twilio.twiml;

  const response = new VoiceResponse();
  const dial = response.dial({ callerId: process.env.TWILIO_CALLER_ID, timeout: 30 });
  dial.number(toPhoneNumber);
  return response.toString();
};

export const validateTwilioSignature = async (req) => {
  const twilio = await loadTwilio();
  const signature = req.headers["x-twilio-signature"];
  const url = `${process.env.API_BASE_URL}${req.originalUrl}`;
  return twilio.validateRequest(process.env.TWILIO_AUTH_TOKEN, signature, url, req.body);
};
