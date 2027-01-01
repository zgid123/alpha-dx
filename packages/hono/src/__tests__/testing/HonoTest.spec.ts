import { Hono } from 'hono';

import { HonoTest } from '../../testing';

describe('#HonoTest', () => {
  describe('.post', () => {
    suite('when JSON data and custom headers are passed', () => {
      it('preserves content-type, custom headers, Response getters, and parsed jsonData', async () => {
        const app = new Hono().post('/items', async (c) => {
          const body = await c.req.json();

          c.header('Set-Cookie', 'session=abc; Path=/; HttpOnly');
          c.header('Vary', 'Accept-Language');

          return c.json(
            {
              acceptLanguage: c.req.header('accept-language'),
              contentType: c.req.header('content-type'),
              data: body,
              message: 'Created',
            },
            201,
          );
        });

        const response = await HonoTest.create(app).post(
          '/items',
          {
            name: 'Sandfin',
          },
          {
            headers: {
              'accept-language': 'en-US',
            },
          },
        );

        expect(response.status).toBe(201);
        expect(response.ok).toBe(true);
        expect(response.headers.get('vary')).toBe('Accept-Language');
        expect(response.headers.getSetCookie()).toEqual([
          'session=abc; Path=/; HttpOnly',
        ]);
        expect(response.jsonData).toEqual({
          acceptLanguage: 'en-US',
          contentType: 'application/json',
          data: {
            name: 'Sandfin',
          },
          message: 'Created',
        });

        await expect(response.json()).resolves.toEqual(response.jsonData);
      });
    });

    suite('when a custom Content-Type header is provided', () => {
      it('preserves the caller content-type header', async () => {
        const app = new Hono().post('/items', (c) => {
          return c.json({
            contentType: c.req.header('content-type'),
          });
        });

        const response = await HonoTest.create(app).post(
          '/items',
          {
            name: 'Sandfin',
          },
          {
            headers: {
              'Content-Type': 'application/merge-patch+json',
            },
          },
        );

        expect(response.status).toBe(200);
        expect(response.jsonData).toEqual({
          contentType: 'application/merge-patch+json',
        });
      });
    });
  });

  describe('.get', () => {
    suite('when query parameters are omitted', () => {
      it('requests the path without a trailing question mark', async () => {
        const app = new Hono().get('/items', (c) => {
          return c.json({
            data: [],
            message: 'ok',
            url: c.req.url,
          });
        });

        const response = await HonoTest.create(app).get('/items');

        expect(response.status).toBe(200);
        expect(response.headers.get('content-type')).toContain(
          'application/json',
        );
        expect(response.jsonData.url).toBe('http://localhost/items');
      });
    });

    suite('when query parameters are provided', () => {
      it('serializes query parameters onto the request URL', async () => {
        const app = new Hono().get('/items', (c) => {
          return c.json({
            limit: c.req.query('limit'),
            page: c.req.query('page'),
          });
        });

        const response = await HonoTest.create(app).get('/items', {
          limit: '10',
          page: '2',
        });

        expect(response.status).toBe(200);
        expect(response.jsonData).toEqual({
          limit: '10',
          page: '2',
        });
      });
    });

    suite('when response is plain text', () => {
      it('leaves jsonData undefined and preserves text()', async () => {
        const app = new Hono().get('/health', (c) => {
          return c.text('Ok!');
        });

        const response = await HonoTest.create(app).get('/health');

        expect(response.status).toBe(200);
        expect(response.jsonData).toBeUndefined();

        await expect(response.text()).resolves.toBe('Ok!');
      });
    });
  });

  describe('.put', () => {
    suite('when JSON payload is sent', () => {
      it('sends a PUT request with JSON body and returns status and jsonData', async () => {
        const app = new Hono().put('/items/1', async (c) => {
          const body = await c.req.json();

          return c.json({
            data: body,
            message: 'Updated',
          });
        });

        const response = await HonoTest.create(app).put('/items/1', {
          name: 'Updated Sandfin',
        });

        expect(response.status).toBe(200);
        expect(response.jsonData).toEqual({
          data: {
            name: 'Updated Sandfin',
          },
          message: 'Updated',
        });
      });
    });
  });

  describe('.delete', () => {
    suite('when route returns 204 No Content', () => {
      it('returns status 204 and undefined jsonData without throwing', async () => {
        const app = new Hono().delete('/items/1', (c) => {
          return c.body(null, 204);
        });

        const response = await HonoTest.create(app).delete('/items/1');

        expect(response.status).toBe(204);
        expect(response.jsonData).toBeUndefined();
      });
    });
  });
});
