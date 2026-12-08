'use strict';

/**
 * Centralised names for everything. Renamed from the old inline strings.
 */
module.exports = {
    SERVICE_NAME: 'node-cicd-svc',
    API_PREFIX: '/api/v1',

    ROUTE_NAMES: {
        HOME: '/home',
        STATUS: '/status',
        STATUS_HEALTHZ: '/status/healthz',
        STATUS_READYZ: '/status/readyz',
        STATUS_INFO: '/status/info',
    },

    LEGACY_ROUTE_MAP: {
        '/': '/api/v1/home',
        '/health': '/api/v1/status/healthz',
    },

    HTTP_STATUS_CODES: {
        OK: 200,
        MOVED_PERMANENTLY: 301,
        PERMANENT_REDIRECT: 308,
        NOT_FOUND: 404,
        INTERNAL_SERVER_ERROR: 500,
        SERVICE_UNAVAILABLE: 503,
    },

    RESPONSE_MESSAGES: {
        HOME_GREETING:
            'Hello, World! This is a CI/CD pipeline deployment using AWS!. Added the whole code using the code pipeline & functionality. Also now my task is completed',
        STATUS_OK: 'Server is running fine!',
        GENERIC_FAILURE: 'Internal Server Error',
        ROUTE_MISSING: 'Route not found',
    },

    DEFAULT_LISTEN_PORT: 3000,
    DEFAULT_LISTEN_HOST: '0.0.0.0',
};
