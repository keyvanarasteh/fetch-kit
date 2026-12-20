[**@tgstack/fetch-kit**](../README.md)

***

[@tgstack/fetch-kit](../README.md) / MemoryTokenStore

# Class: MemoryTokenStore

Defined in: [src/tokens.ts:31](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/tokens.ts#L31)

In-memory store — the default when a client gets no `tokenStore`.

## Implements

- [`TokenStore`](../interfaces/TokenStore.md)

## Constructors

### Constructor

> **new MemoryTokenStore**(): `MemoryTokenStore`

#### Returns

`MemoryTokenStore`

## Methods

### clear()

> **clear**(): `void`

Defined in: [src/tokens.ts:46](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/tokens.ts#L46)

#### Returns

`void`

***

### get()

> **get**(`key`): `string` \| `undefined`

Defined in: [src/tokens.ts:34](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/tokens.ts#L34)

#### Parameters

##### key

`string`

#### Returns

`string` \| `undefined`

#### Implementation of

[`TokenStore`](../interfaces/TokenStore.md).[`get`](../interfaces/TokenStore.md#get)

***

### remove()

> **remove**(`key`): `void`

Defined in: [src/tokens.ts:42](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/tokens.ts#L42)

#### Parameters

##### key

`string`

#### Returns

`void`

#### Implementation of

[`TokenStore`](../interfaces/TokenStore.md).[`remove`](../interfaces/TokenStore.md#remove)

***

### set()

> **set**(`key`, `value`): `void`

Defined in: [src/tokens.ts:38](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/tokens.ts#L38)

#### Parameters

##### key

`string`

##### value

`string`

#### Returns

`void`

#### Implementation of

[`TokenStore`](../interfaces/TokenStore.md).[`set`](../interfaces/TokenStore.md#set)
