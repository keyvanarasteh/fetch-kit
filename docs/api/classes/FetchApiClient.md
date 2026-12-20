[**@tgstack/fetch-kit**](../README.md)

***

[@tgstack/fetch-kit](../README.md) / FetchApiClient

# Class: FetchApiClient

Defined in: [src/client.ts:79](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L79)

## Constructors

### Constructor

> **new FetchApiClient**(`options`): `FetchApiClient`

Defined in: [src/client.ts:88](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L88)

#### Parameters

##### options

[`ClientOptions`](../interfaces/ClientOptions.md)

#### Returns

`FetchApiClient`

## Methods

### clearTokens()

> **clearTokens**(): `void` \| `Promise`\<`void`\>

Defined in: [src/client.ts:136](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L136)

Removes both tokens (source `TokenManager.clearTokens`).

#### Returns

`void` \| `Promise`\<`void`\>

***

### delete()

> **delete**\<`T`\>(`url`, `params?`, `config?`): `Promise`\<`T`\>

Defined in: [src/client.ts:172](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L172)

#### Type Parameters

##### T

`T`

#### Parameters

##### url

`string`

##### params?

`Record`\<`string`, `unknown`\>

##### config?

[`RequestConfig`](../interfaces/RequestConfig.md)

#### Returns

`Promise`\<`T`\>

***

### get()

> **get**\<`T`\>(`url`, `params?`, `config?`): `Promise`\<`T`\>

Defined in: [src/client.ts:150](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L150)

#### Type Parameters

##### T

`T`

#### Parameters

##### url

`string`

##### params?

`Record`\<`string`, `unknown`\>

##### config?

[`RequestConfig`](../interfaces/RequestConfig.md)

#### Returns

`Promise`\<`T`\>

***

### getRefreshToken()

> **getRefreshToken**(): `string` \| `Promise`\<`string` \| `undefined`\> \| `undefined`

Defined in: [src/client.ts:107](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L107)

#### Returns

`string` \| `Promise`\<`string` \| `undefined`\> \| `undefined`

***

### getToken()

> **getToken**(): `string` \| `Promise`\<`string` \| `undefined`\> \| `undefined`

Defined in: [src/client.ts:103](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L103)

Reads through the store; async if the store is async.

#### Returns

`string` \| `Promise`\<`string` \| `undefined`\> \| `undefined`

***

### hasToken()

> **hasToken**(): `boolean` \| `Promise`\<`boolean`\>

Defined in: [src/client.ts:111](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L111)

#### Returns

`boolean` \| `Promise`\<`boolean`\>

***

### patch()

> **patch**\<`T`, `D`\>(`url`, `data?`, `config?`): `Promise`\<`T`\>

Defined in: [src/client.ts:166](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L166)

#### Type Parameters

##### T

`T`

##### D

`D` = `unknown`

#### Parameters

##### url

`string`

##### data?

`D`

##### config?

[`RequestConfig`](../interfaces/RequestConfig.md)

#### Returns

`Promise`\<`T`\>

***

### post()

> **post**\<`T`, `D`\>(`url`, `data?`, `config?`): `Promise`\<`T`\>

Defined in: [src/client.ts:154](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L154)

#### Type Parameters

##### T

`T`

##### D

`D` = `unknown`

#### Parameters

##### url

`string`

##### data?

`D`

##### config?

[`RequestConfig`](../interfaces/RequestConfig.md)

#### Returns

`Promise`\<`T`\>

***

### put()

> **put**\<`T`, `D`\>(`url`, `data?`, `config?`): `Promise`\<`T`\>

Defined in: [src/client.ts:160](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L160)

#### Type Parameters

##### T

`T`

##### D

`D` = `unknown`

#### Parameters

##### url

`string`

##### data?

`D`

##### config?

[`RequestConfig`](../interfaces/RequestConfig.md)

#### Returns

`Promise`\<`T`\>

***

### setRefreshToken()

> **setRefreshToken**(`token`): `void` \| `Promise`\<`void`\>

Defined in: [src/client.ts:120](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L120)

#### Parameters

##### token

`string`

#### Returns

`void` \| `Promise`\<`void`\>

***

### setToken()

> **setToken**(`token`): `void` \| `Promise`\<`void`\>

Defined in: [src/client.ts:116](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L116)

#### Parameters

##### token

`string`

#### Returns

`void` \| `Promise`\<`void`\>

***

### setTokens()

> **setTokens**(`tokens`): `void` \| `Promise`\<`void`\>

Defined in: [src/client.ts:124](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L124)

#### Parameters

##### tokens

###### refreshToken?

`string`

###### token

`string`

#### Returns

`void` \| `Promise`\<`void`\>

***

### upload()

> **upload**\<`T`\>(`url`, `formData`, `config?`): `Promise`\<`T`\>

Defined in: [src/client.ts:181](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L181)

Multipart upload. The source exposed `onProgress(percent)` via axios's
`onUploadProgress` — fetch cannot report upload progress, so that
callback is dropped here. Timeout defaults to 60s (source behavior).

#### Type Parameters

##### T

`T`

#### Parameters

##### url

`string`

##### formData

`FormData`

##### config?

[`RequestConfig`](../interfaces/RequestConfig.md)

#### Returns

`Promise`\<`T`\>
