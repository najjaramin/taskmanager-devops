async function forward(request) {
    const path = request.nextUrl.pathname.replace(/^\/api/, '');
    const method = request.method;

    let target;

    if (
        ['/auth/login', '/auth/register'].includes(path)
        && method === 'POST'
    ) {
        target = process.env.AUTH_URL;
    } else if (
        path === '/tasks' && ['GET', 'POST'].includes(method)
        || /^\/tasks\/\d+$/.test(path) && ['PUT', 'DELETE'].includes(method)
    ) {
        target = process.env.TASK_URL;
    } else if (
        path === '/notifications' && method === 'GET'
        || /^\/notifications\/\d+\/read$/.test(path) && method === 'PATCH'
    ) {
        target = process.env.NOTIFICATION_URL;
    } else {
        return Response.json({ message: 'Route introuvable' }, { status: 404 });
    }

    try {
        const headers = {};

        const authorization = request.headers.get('authorization');

        if (authorization) {
            headers.Authorization = authorization;
        }

        const options = {
            method,
            headers,
            cache: 'no-store'
        };

        if (['POST', 'PUT', 'PATCH'].includes(method)) {
            headers['Content-Type'] = 'application/json';
            options.body = await request.text();
        }

        const response = await fetch(target + path, options);

        return new Response(
            response.status === 204 ? null : await response.text(),
            {
                status: response.status,
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );
    } catch {
        return Response.json(
            { message: 'Microservice indisponible' },
            { status: 502 }
        );
    }
}

export { forward as GET, forward as POST, forward as PUT,
         forward as PATCH, forward as DELETE };
