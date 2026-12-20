[**@tgstack/fetch-kit**](../README.md)

***

[@tgstack/fetch-kit](../README.md) / withRetry

# Function: withRetry()

> **withRetry**\<`T`\>(`fn`, `retries?`, `delay?`, `sleep?`): `Promise`\<`T`\>

Defined in: [src/retry.ts:22](https://github.com/keyvanarasteh/fetch-kit/blob/master/src/retry.ts#L22)

## Type Parameters

### T

`T`

## Parameters

### fn

() => `Promise`\<`T`\>

### retries?

`number` = `MAX_RETRIES`

### delay?

`number` = `RETRY_DELAY`

### sleep?

[`Sleep`](../type-aliases/Sleep.md) = `defaultSleep`

## Returns

`Promise`\<`T`\>
