'use strict';

const expressFramework = require('express');
const corsMiddleware = require('cors');
const {
    SERVICE_NAME,
    API_PREFIX,
    ROUTE_NAMES,
    LEGACY_ROUTE_MAP,
    HTTP_STATUS_CODES,
    RESPONSE_MESSAGES,
    DEFAULT_LISTEN_PORT,
    DEFAULT_LISTEN_HOST,
} = require('./constants');

const httpServerApplication = expressFramework();
const apiVersionRouter = expressFramework.Router();
const listenPortNumber = Number(process.env.APP_LISTEN_PORT || process.env.PORT || DEFAULT_LISTEN_PORT);
const listenHostAddress = process.env.APP_LISTEN_HOST || DEFAULT_LISTEN_HOST;
const processStartTimestamp = Date.now();

// ---------------------------------------------------------------------------
// Middleware registration
// ---------------------------------------------------------------------------
httpServerApplication.use(corsMiddleware());
httpServerApplication.use(expressFramework.json());

// ---------------------------------------------------------------------------
// Legacy route redirects (old names -> new names)
// ---------------------------------------------------------------------------
Object.entries(LEGACY_ROUTE_MAP).forEach(([legacyPath, modernPath]) => {
    httpServerApplication.get(legacyPath, (incomingRequest, outgoingResponse) => {
        outgoingResponse.redirect(HTTP_STATUS_CODES.PERMANENT_REDIRECT, modernPath);
    });
});

// ---------------------------------------------------------------------------
// Versioned routes
// ---------------------------------------------------------------------------
apiVersionRouter.get(ROUTE_NAMES.HOME, (incomingRequest, outgoingResponse) => {
    outgoingResponse.status(HTTP_STATUS_CODES.OK).send(RESPONSE_MESSAGES.HOME_GREETING);
});

apiVersionRouter.get(ROUTE_NAMES.STATUS_HEALTHZ, (incomingRequest, outgoingResponse) => {
    outgoingResponse.status(HTTP_STATUS_CODES.OK).json({
        serviceStatus: 'ok',
        serviceMessage: RESPONSE_MESSAGES.STATUS_OK,
    });
});

apiVersionRouter.get(ROUTE_NAMES.STATUS_READYZ, (incomingRequest, outgoingResponse) => {
    outgoingResponse.status(HTTP_STATUS_CODES.OK).json({ serviceReady: true });
});

apiVersionRouter.get(ROUTE_NAMES.STATUS_INFO, (incomingRequest, outgoingResponse) => {
    outgoingResponse.status(HTTP_STATUS_CODES.OK).json({
        serviceName: SERVICE_NAME,
        serviceUptimeMs: Date.now() - processStartTimestamp,
        runtimeVersion: process.version,
        processIdentifier: process.pid,
    });
});

httpServerApplication.use(API_PREFIX, apiVersionRouter);

// ---------------------------------------------------------------------------
// Fallthrough + error handling
// ---------------------------------------------------------------------------
httpServerApplication.use((incomingRequest, outgoingResponse) => {
    outgoingResponse.status(HTTP_STATUS_CODES.NOT_FOUND).json({
        errorMessage: RESPONSE_MESSAGES.ROUTE_MISSING,
        requestedPath: incomingRequest.originalUrl,
    });
});

// eslint-disable-next-line no-unused-vars
httpServerApplication.use((caughtError, incomingRequest, outgoingResponse, nextHandler) => {
    console.error('[' + SERVICE_NAME + '] unhandled error:', caughtError.stack);
    outgoingResponse
        .status(HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR)
        .json({ errorMessage: RESPONSE_MESSAGES.GENERIC_FAILURE });
});

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------
httpServerApplication.listen(listenPortNumber, listenHostAddress, () => {
    console.log(`[${SERVICE_NAME}] listening on http://${listenHostAddress}:${listenPortNumber}${API_PREFIX}`);
});

module.exports = httpServerApplication;
