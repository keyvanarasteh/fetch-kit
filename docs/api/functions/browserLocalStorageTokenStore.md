[**@tgstack/fetch-kit**](../README.md)

***

[@tgstack/fetch-kit](../README.md) / browserLocalStorageTokenStore

# Function: browserLocalStorageTokenStore()

> **browserLocalStorageTokenStore**(`options?`): [`TokenStore`](../interfaces/TokenStore.md)

Defined in: [src/tokens.ts:72](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/tokens.ts#L72)

localStorage-backed `TokenStore` for browsers. The factory is deliberately
lazy: `localStorage` is resolved inside each method call, never at import
or factory time, so this module is safe to import under SSR/node.

## Parameters

### options?

[`BrowserTokenStoreOptions`](../interfaces/BrowserTokenStoreOptions.md) = `{}`

## Returns

[`TokenStore`](../interfaces/TokenStore.md)
