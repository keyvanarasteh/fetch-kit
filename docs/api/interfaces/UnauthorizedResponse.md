[**@tgstack/fetch-kit**](../README.md)

***

[@tgstack/fetch-kit](../README.md) / UnauthorizedResponse

# Interface: UnauthorizedResponse

Defined in: [src/client.ts:52](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L52)

Payload handed to `onUnauthorized` — replaces the bare 'auth:unauthorized' event.

## Properties

### message

> **message**: `string`

Defined in: [src/client.ts:57](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L57)

the ApiException message derived from the response body

***

### status

> **status**: `number`

Defined in: [src/client.ts:53](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L53)

***

### url

> **url**: `string`

Defined in: [src/client.ts:55](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/client.ts#L55)

request path as passed to the client (not the absolute URL)
