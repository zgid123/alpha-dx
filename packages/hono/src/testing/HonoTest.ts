/** biome-ignore-all lint/suspicious/noExplicitAny: generic usage */
import type { Hono } from 'hono';
import type { ExtractSchema, MergeSchemaPath, Schema } from 'hono/types';

export interface IResponse<T = any> extends Response {
  jsonData: {
    data: T;
    message: string;
    [key: string]: any;
  };
}

export interface IOptions {
  headers?: HeadersInit;
}

export class HonoTest<
  T extends Hono<any, Schema> = Hono<any, Schema>,
  // @ts-expect-error
  TExtract = keyof MergeSchemaPath<ExtractSchema<T>, '/'>,
  // @ts-expect-error
  TPath = TExtract | Omit<string, TExtract>,
> {
  #app: T;

  private constructor(app: T) {
    this.#app = app;
  }

  static create<T extends Hono<any, Schema> = Hono<any, Schema>>(
    app: T,
  ): HonoTest<T> {
    return new HonoTest(app);
  }

  public post<TData = any>(
    path: TPath,
    data?: any,
    options?: IOptions,
  ): Promise<IResponse<TData>> {
    return this.#request<TData>('POST', path as string, data, options);
  }

  public get<TData = any>(
    path: TPath,
    data?: any,
    options?: IOptions,
  ): Promise<IResponse<TData>> {
    const queryString = data ? new URLSearchParams(data).toString() : '';
    const pathString = queryString
      ? `${path}?${queryString}`
      : (path as string);

    return this.#request<TData>('GET', pathString, undefined, options);
  }

  public put<TData = any>(
    path: TPath,
    data?: any,
    options?: IOptions,
  ): Promise<IResponse<TData>> {
    return this.#request<TData>('PUT', path as string, data, options);
  }

  public delete<TData = any>(
    path: TPath,
    data?: any,
    options?: IOptions,
  ): Promise<IResponse<TData>> {
    return this.#request<TData>('DELETE', path as string, data, options);
  }

  async #request<TData>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    data?: TData,
    options: IOptions = {},
  ): Promise<IResponse<TData>> {
    const { headers, ...restOptions } = options;
    const mergedHeaders = new Headers(headers);

    if (data !== undefined && !mergedHeaders.has('content-type')) {
      mergedHeaders.set('content-type', 'application/json');
    }

    const result = await this.#app.request(path, {
      ...restOptions,
      body: data !== undefined ? JSON.stringify(data) : undefined,
      headers: mergedHeaders,
      method,
    });

    const contentType = (
      result.headers.get('content-type') ?? ''
    ).toLowerCase();
    let jsonData: IResponse<TData>['jsonData'] | undefined;

    if (contentType.includes('json')) {
      const rawBody = await result.clone().text();

      if (rawBody) {
        jsonData = JSON.parse(rawBody) as IResponse<TData>['jsonData'];
      }
    }

    return Object.assign(result, {
      jsonData,
    }) as IResponse<TData>;
  }
}
