[**@tgstack/fetch-kit**](../README.md)

***

[@tgstack/fetch-kit](../README.md) / ClientOptions

# Interface: ClientOptions

Defined in: [src/client.ts:62](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L62)

## Properties

### baseUrl

> **baseUrl**: `string`

Defined in: [src/client.ts:64](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L64)

prefix for relative URLs, e.g. 'https://mini.example/api'

***

### debug?

> `optional` **debug?**: `boolean`

Defined in: [src/client.ts:76](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L76)

log `[API] METHOD url - status (ms)` on success (source gated on import.meta.env.DEV)

***

### defaultTimeout?

> `optional` **defaultTimeout?**: `number`

Defined in: [src/client.ts:74](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L74)

instance-wide timeout in ms (source DEFAULT_TIMEOUT = 30000)

***

### fetch?

> `optional` **fetch?**: [`FetchLike`](../type-aliases/FetchLike.md)

Defined in: [src/client.ts:70](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L70)

defaults to globalThis.fetch

***

### onUnauthorized?

> `optional` **onUnauthorized?**: (`response`) => `void` \| `Promise`\<`void`\>

Defined in: [src/client.ts:68](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L68)

called once per 401 response, after tokens are cleared

#### Parameters

##### response

[`UnauthorizedResponse`](UnauthorizedResponse.md)

#### Returns

`void` \| `Promise`\<`void`\>

***

### sleep?

> `optional` **sleep?**: [`Sleep`](../type-aliases/Sleep.md)

Defined in: [src/client.ts:72](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L72)

retry wait fn; inject to advance retries synchronously in tests

***

### tokenStore?

> `optional` **tokenStore?**: [`TokenStore`](TokenStore.md)

Defined in: [src/client.ts:66](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L66)

token storage; default a fresh `MemoryTokenStore`
