[**@tgstack/fetch-kit**](../README.md)

***

[@tgstack/fetch-kit](../README.md) / RequestConfig

# Interface: RequestConfig

Defined in: [src/client.ts:42](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L42)

Per-request options — same fields as the source `RequestConfig`.

## Properties

### retries?

> `optional` **retries?**: `number`

Defined in: [src/client.ts:48](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L48)

opt-in retries via `withRetry`; unset = single attempt (source behavior)

***

### skipAuth?

> `optional` **skipAuth?**: `boolean`

Defined in: [src/client.ts:44](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L44)

send without the Bearer header (real flag; the source used a temporary header)

***

### timeout?

> `optional` **timeout?**: `number`

Defined in: [src/client.ts:46](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L46)

per-call timeout in ms; default `defaultTimeout` (60s for upload)
