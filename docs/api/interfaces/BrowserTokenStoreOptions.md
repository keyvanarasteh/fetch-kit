[**@tgstack/fetch-kit**](../README.md)

***

[@tgstack/fetch-kit](../README.md) / BrowserTokenStoreOptions

# Interface: BrowserTokenStoreOptions

Defined in: [src/tokens.ts:58](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/tokens.ts#L58)

## Properties

### prefix?

> `optional` **prefix?**: `string`

Defined in: [src/tokens.ts:60](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/tokens.ts#L60)

namespace all storage keys, e.g. 'myapp' → 'myapp:authToken'

***

### refreshTokenName?

> `optional` **refreshTokenName?**: `string`

Defined in: [src/tokens.ts:64](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/tokens.ts#L64)

storage key for the refresh token; default 'refreshToken' (source key)

***

### tokenName?

> `optional` **tokenName?**: `string`

Defined in: [src/tokens.ts:62](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/tokens.ts#L62)

storage key for the auth token; default 'authToken' (source key)
