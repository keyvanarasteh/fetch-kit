[**@tgstack/fetch-kit**](../README.md)

***

[@tgstack/fetch-kit](../README.md) / TokenStore

# Interface: TokenStore

Defined in: [src/tokens.ts:24](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/tokens.ts#L24)

Minimal key/value token storage. Every method may be sync or async; the
client awaits both. `get` returns `undefined` for missing keys.

## Methods

### get()

> **get**(`key`): `string` \| `Promise`\<`string` \| `undefined`\> \| `undefined`

Defined in: [src/tokens.ts:25](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/tokens.ts#L25)

#### Parameters

##### key

`string`

#### Returns

`string` \| `Promise`\<`string` \| `undefined`\> \| `undefined`

***

### remove()

> **remove**(`key`): `void` \| `Promise`\<`void`\>

Defined in: [src/tokens.ts:27](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/tokens.ts#L27)

#### Parameters

##### key

`string`

#### Returns

`void` \| `Promise`\<`void`\>

***

### set()

> **set**(`key`, `value`): `void` \| `Promise`\<`void`\>

Defined in: [src/tokens.ts:26](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/tokens.ts#L26)

#### Parameters

##### key

`string`

##### value

`string`

#### Returns

`void` \| `Promise`\<`void`\>
