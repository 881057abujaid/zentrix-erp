export const createServerLifecycle = ({
    app,
    port,
    environment,
    connectDatabase,
    disconnectDatabase,
    logger = console,
    exit = (code) => process.exit(code),
    shutdownTimeoutMs = 10000,
}) => {
    let server;
    let isShuttingDown = false;
    let startupPromise;
    let shutdownPromise;

    const start = () => {
        if (startupPromise) {
            return startupPromise;
        }

        startupPromise = (async () => {
            await connectDatabase();

            if (isShuttingDown) {
                return;
            }

            server = app.listen(port, () => {
                logger.log(`
  =====================================
       ZENTRIX ERP API SERVER
  =====================================

  Environment : ${environment}
  Port        : ${port}
  URL         : http://localhost:${port}
  Health      : /api/v1/health

  =====================================
                `);
            });

            return server;
        })();

        return startupPromise;
    };

    const shutdown = (signal) => {
        if (shutdownPromise) {
            return shutdownPromise;
        }

        isShuttingDown = true;

        logger.log(`\n${signal} received. Shutting down...`);

        shutdownPromise = (async () => {
            const forceShutdownTimer = setTimeout(() => {
                logger.error("Graceful shutdown timed out.");
                exit(1);
            }, shutdownTimeoutMs);

            forceShutdownTimer.unref();

            try {
                // Wait for startup to finish.
                await startupPromise?.catch(() => { });

                // Close HTTP server if it was started.
                if (server) {
                    await new Promise((resolve, reject) => {
                        server.close((error) => {
                            if (error) {
                                reject(error);
                                return;
                            }

                            resolve();
                        });
                    });

                    logger.log("HTTP server closed.");
                }

                // Disconnect MongoDB
                await disconnectDatabase();

                logger.log("Application shutdown completed.");

                clearTimeout(forceShutdownTimer);

                exit(0);
            } catch (error) {
                logger.error("Application shutdown failed.");
                logger.error(error.message);

                clearTimeout(forceShutdownTimer);

                exit(1);
            }
        })();

        return shutdownPromise;
    };

    return {
        start,
        shutdown,
    }
}