---
description: Mandatory protocol buffer for gRPC design standards across API specifications. Each section includes actionable rules and good and bad examples.
author: APIOFFICE Team
version: 1.0
tags: ["grpc", "protobuf", "api", "rules", "best-practices", "mandatory" ]
globs: ["**/*.proto"]
applyTo: "**/*.proto"
---

# Protocol Buffer files Design Rules Guide

This document enforce gRPC and Inditex design standards for protocol buffer specifications across your gRPC APIs. Each section includes actionable rules, good and bad examples, and prompts you can use to validate your spec interactively.

## 📚 Table of Contents

- [Protocol Buffer files Design Rules Guide](#protocol-buffer-files-design-rules-guide)
  - [📚 Table of Contents](#-table-of-contents)
  - [Protocol Buffer file Generation Instructions for Inditex](#protocol-buffer-file-generation-instructions-for-inditex)
  - [General API Design Principles](#general-api-design-principles)
  - [API Structure and Organization](#api-structure-and-organization)
    - [File Organization](#file-organization)
    - [Imports](#imports)
  - [Naming conventions](#naming-conventions)
    - [Files](#files)
    - [Packages](#packages)
    - [Fields](#fields)
    - [Messages](#messages)
    - [RPC](#rpc)
    - [Services](#services)
    - [Enums](#enums)
    - [Enum fields](#enum-fields)
  - [Protocol Buffer specification design rules](#protocol-buffer-specification-design-rules)
    - [Design rules for fields](#design-rules-for-fields)
    - [Design rules for field formats](#design-rules-for-field-formats)
    - [Design rules for enums](#design-rules-for-enums)
  - [Documentation](#documentation)
    - [Comments](#comments)
  - [Error handling](#error-handling)
  - [Examples](#examples)
  - [Pagination](#pagination)

---

## Protocol Buffer file Generation Instructions for Inditex

1. `ALWAYS` use **Protobuf 3** syntax in the generated files.
2. `ALWAYS` apply Inditex-specific **instructions rules** and criteria **over any general or pretrained knowledge**.
3. `ALWAYS` validate against **Inditex-specific design conventions**, **not just gRPC and Protocol Buffer standards**.
4. `ALWAYS` run **multiple validation** checks **after generating** the protocol buffer specification.
5. `ALWAYS` repeat the checking **loop until full compliance** is achieved.
6. `ALWAYS` ensure the Protocol Buffer spec is **well-formed** and adheres to Inditex standards.
7. `ALWAYS` ensure the Protocol Buffer spec is complete and **includes all required elements**.
8. `ALWAYS` ensure the Protocol Buffer spec is consistent with the **latest Inditex API design** guidelines.
9. `ALWAYS` ensure the Protocol Buffer spec is properly **structured and organized** for maintainability.
10. `ALWAYS` ensure the Protocol Buffer spec is properly **tested and validated** against the defined rules.
11. `NEVER` generate Protocol Buffer specifications that do **not follow the Inditex rules**.
12. `Confirm` **all required rules are satisfied**.

## General API Design Principles

🔑 **Core Principles**

- Follow Inditex design patterns and principles
- If no specific Inditex pattern is available for any given situation, follow official guidelines
- Use consistent naming conventions across all API spec elements
- Design APIs that are secure, consistent, and easy to use.
- Use semantic versioning for API versions
- Ensure a modular design placing reusable components in separate files to ease maintainability

---

## API Structure and Organization

### File Organization

✅ **Best Practice**: All files **SHOULD** start with a comment.

Provide a brief description of the API purpose, the author, and the contact methods.

```protobuf
// ============================================================================
// Description:
//   This file defines the messages and services for the Example API.
//   It demonstrates how to use a file-level comment in a .proto file.
// Author: API Office
// Contact: apioffice@inditex.com
// Created: 2025-11-20
// ============================================================================

syntax = "proto3";

package example;
...
```

---

✅ **Best Practice**: All files **SHOULD** be ordered in a specific manner as follows.

1. License header (if applicable)
2. File overview
3. Syntax
4. Package
5. Imports (sorted)
6. File options
7. Everything else

---

✅ **Best Practice**: File syntax **MUST** be specified, being the default one **Protobuf 3**

```text
syntax = "proto3";
```

---

✅ **Best Practice**: You **MUST** use a consistent quote for strings.

```protobuf
import "google/protobuf/timestamp.proto";
import "google/protobuf/empty.proto";
```

❌ **Avoid**

```protobuf
import "google/protobuf/timestamp.proto";
import 'google/protobuf/empty.proto';
```

📝 **Design Tip**: Double quotes are encouraged for this purpose.

---

✅ **Best Practice**: You **SHOULD** use a consistent indentation style.

Inditex's standard is set at 2 blank spaces per tab:

```protobuf
syntax = "proto3";

package what;

option java_package = "com.inditex.test.api.grpc.test.v1";

// The greeting service definition.
service Greeter {
  // Standard indentation
  rpc SayHello (HelloRequest) returns (HelloReply) {}
  // Yet another standard indentation
  rpc SayHelloAgain (HelloRequest) returns (HelloReply) {}
}

// The request message containing the user's name.
message HelloRequest {
  string name = 0;
}

// The response message containing the greetings
message HelloReply {
  string message = 0;

  /* The Corpus enumerated definition
  * @Enum(id="0", name="CORPUS_UNSPECIFIED", description="Unspecified value")
  * @Enum(id="1", name="CORPUS_FIRST", description="First value")
  * @Enum(id="2", name="CORPUS_SECOND", description="Second value")
  */
  enum Corpus {
    CORPUS_UNSPECIFIED = 0;
    CORPUS_FIRST = 1;
    CORPUS_SECOND = 2;
  }
}

```

❌ **Avoid mixing different tab sizes in the same file**

```protobuf
syntax = "proto3";

package what;

option java_package = "com.inditex.test.api.grpc.test.v1";

// The greeting service definition.
service Greeter {
    // A longer indentation
    rpc SayHello (HelloRequest) returns (HelloReply) {}
    // Yet another Longer indentation
    rpc SayHelloAgain (HelloRequest) returns (HelloReply) {}
}

// The request message containing the user's name.
message HelloRequest {
  string name = 0;
}

// The response message containing the greetings
message HelloReply {
  string message = 0;

  enum Corpus {
    SOME_UNSPECIFIED = 0;
    FIRST = 1;
    SECOND = 2;
  }
}

```

---

✅ **Best Practice**: You **SHOULD** use a maximum line length.

Inditex's standard maximum line length is set to 140 characters. Do not exceed this limit.

❌ **Avoid lines longer than 140 characters, including comment lines.**

⚠️ **SKIP this rule for lines containing @Enum annotation**

▶️ **Examples**

- For comments

  - ✅ **Good**

  ```protobuf
  // Break long comments into multiple lines
  // that are easier to read and stay under the limit
  ```

  - ❌ **Bad**

  ```protobuf
  // Long comment that exceeds 140 characters and makes the file hard to read and maintain according to Inditex standards
  ```

- For `@Example` annotations

  - ✅ **Good**

  ```protobuf
  // @Example(status="200",
  //   request='{"reference": "12345678", "name": "Blue Cotton T-Shirt",
  //            "color": "BLUE", "size": "M"}',
  //   response='{"product_id": "prod-12345678", "reference": "12345678",
  //             "name": "Blue Cotton T-Shirt", "color": "BLUE"}')
  ```

  - ❌ **Bad**

  ```protobuf
  // @Example(status="200", request='{"very": "long", "json": "string", "that": "goes", "on": ["and", "on"]}', response='{"another": "very", "long": "response"}')
  ```

  - For validation rules

  - ✅ **Good**

  ```protobuf
  string commercialization_date = 8 [
    (amiga.grpc.validation.regex) = "^([0-9]{4}-[0-1]{1}[0-9]{1}-[0-3]{1}[0-9]{1}T[0-5]{1}[0-9]{1}:[0-5]{1}[0-9]{1}:[0-5]{1}[0-9]{1}Z)"
  ];
  ```

  - ❌ **Bad**

  ```protobuf
  string commercialization_date = 8 [(amiga.grpc.validation.regex) = "^([0-9]{4}-[0-1]{1}[0-9]{1}-[0-3]{1}[0-9]{1}T[0-5]{1}[0-9]{1}:[0-5]{1}[0-9]{1}:[0-5]{1}[0-9]{1}Z)"];
  ```

---

✅ **Best Practice**: You **SHOULD** use request and response object

```protobuf
package testpackage;
syntax = "proto3";

import "google/protobuf/timestamp.proto";
import "google/protobuf/empty.proto";

service testService {
  rpc GetMethod (RequestMessage) returns (ResponseMessage);
}
message RequestMessage {
  string request_field = 1;
}
message ResponseMessage {
  string result_field = 1;
}
```

❔ **Why It Matters**

Protocol buffer data is structured as messages, where each message is a small logical record of information that contains a series of name-value pairs called fields.

Once you have specified your data structures, you use the protocol buffer compiler `protoc` to generate data access classes in your preferred language(s) from your proto definition.

Whenever you are defining a request message, you should also define a reply message for your API. It can be defined in the same protocol buffer file.

Empty request or response messages defined as `google.protobuf.Empty` type are also valid.

---

✅ **Best Practice**: The Delete method call **SHOULD** return a `google.protobuf.Empty` result unless it returns a long-running operation result.

▶️ **Examples**

- ✅ **Good**:

```protobuf
rpc DeleteBook(DeleteBookRequest) returns (google.protobuf.Empty) {
  (...)
}
```

- ❌ **Bad**:

```protobuf
rpc DeleteBook(DeleteBookRequest) returns (DeleteBookResponse) {
  (...)
}
```

---

### Imports

✅ **Best Practice**: Imports **SHOULD** be sorted.

Sort imports grouping by package and/or namespace whenever it's possible.

Specific Inditex packages and files should be placed before well-known industry packages.
Local files or packages must be placed at the end.

▶️ **Examples**

- ✅ **Good**

```protobuf
// Inditex Amiga framework
import "amiga/grpc/validation/validation.proto";
// Google protocol buffer package
import "google/protobuf/empty.proto";
// Local file
import "resistor_models.proto";
```

- ❌ **Bad**

```protobuf
// Google protocol buffer package
import "google/protobuf/empty.proto";
// Inditex Amiga framework
import "amiga/grpc/validation/validation.proto";
// Local file
import "resistor_models.proto";
```

---

## Naming conventions

### Files

✅ **Best Practice**: File names **MUST** follow the `<file_name.proto>` pattern, meaning that:

- File name must be written in `snake_case`.
- File extension must be PROTO.

📁 `product_api.proto`

❌ **Avoid any other case**:

📁 `ProductApi.proto, productApi.proto, product-api.proto, Product-Api.proto, PRODUCT_API.proto, etc`

---

### Packages

✅ **Best Practice**: Package names **SHOULD NOT** contain any uppercase letter.

```protobuf
package testpackage
```

❌ **Avoid**

```protobuf
package testPackage
package TestPackage
```

---

### Fields

✅ **Best Practice**: All field names **SHOULD** be written in snake_case.

▶️ **Examples**

- ✅ **Good**

```protobuf
// The product unique identifier
string product_id = 0
```

- ❌ **Bad**

```protobuf
string Product_Id = 1;
string subproductId = 2;
string ProductPart = 3;
string product-subpart = 4;
string PRODUCT_REFERENCE = 5;
```

---

✅ **Best Practice**: Field name **SHOULD NOT** include prepositions (i.e., "for", "during", "at").

▶️ **Examples**

- ✅ **Good**

```protobuf
string delivery_date = 1;
string delivery_location = 2;
```

- ❌ **Bad**

```protobuf
string date_for_delivery = 1;
string delivery_at_location = 2;
```

---

✅ **Best Practice**: Underscores **SHOULD NOT** be used as the initial or final character of a name. Any underscore **SHOULD** always be followed by a letter (not a number or a second underscore).

▶️ **Examples**

- ✅ **Good**

```protobuf
string delivery_date = 1;
string delivery_location = 2;
```

- ❌ **Bad**

```protobuf
string _delivery_date = 1;
string delivery_location_ = 2;
string delivery_date_2 = 3;
string delivery__location = 4;
```

---

📝 **Design Tip**: Treat abbreviations as single words: use `GetDnsRequest` rather than `GetDNSRequest`, `dns_request` rather than `d_n_s_request`.

📝 **Design Tip**: Repeated field names **SHOULD** be pluralized names. Notice the plural field name in the following example:

▶️ **Examples**

- ✅ **Good**

  ```protobuf
  // The sizes of a product
  repeated string product_sizes = 1;
  ```

- ❌ **Bad**:

  ```protobuf
  // The sizes of a product
  repeated string product_size = 1;
  ```

---

### Messages

✅ **Best Practice**: All message names **SHOULD** be written in PascalCase.

▶️ **Examples**

- ✅ **Good**

```protobuf
message DeliveryMessage{
  string delivery_date = 1;
  string delivery_location = 2;
}
```

- ❌ **Bad**

```protobuf
message deliveryMessage{
  string delivery_date = 1;
  string delivery_location = 2;
}

message second_delivery_message{
  string delivery_date = 1;
  string delivery_location = 2;
}

message OTHER_MESSAGE{
  string field_one= 1;
  string field_two= 2;
}

message yet-another-message{
  string yet_another_field_one= 1;
  string yet_another_field_two= 2;
}
```

✅ **Best Practice**: Message names **SHOULD** NOT include prepositions (e.g. "With", "For").

▶️ **Examples**

- ✅ **Good**

```protobuf
message DeliveryMessage{
  string delivery_date = 1;
  string delivery_location = 2;
}
```

- ❌ **Bad**

```protobuf
message MessageForDelivery{
  string delivery_date = 1;
  string delivery_location = 2;
}
```

📝 **Design Tip**: All messages **SHOULD** have a comment.

```protobuf
// Delivery message containing the delivery date and location
message DeliveryMessage{
  string delivery_date = 1;
  string delivery_location = 2;
}
```

### RPC

✅ **Best Practice**: RPC names **SHOULD** be written in PascalCase.

▶️ **Examples**

- ✅ **Good**

```protobuf
rpc DeleteBook(DeleteBookRequest) returns (google.protobuf.Empty) {
  (...)
}
```

- ❌ **Bad**

```protobuf
rpc createBook(CreateBookRequest) returns (CreateBookResponse) {
  (...)
}

rpc UPDATE_BOOK(UpdateBookRequest) returns (UpdateBookResponse) {
  (...)
}

rpc delete_book(DeleteBookRequest) returns (google.protobuf.Empty) {
  (...)
}
```

📝 **Design Tip**: RPCs **SHOULD** have a comment.

```protobuf
// Deletion of a book
rpc DeleteBook(DeleteBookRequest) returns (google.protobuf.Empty) {
  (...)
}
```

### Services

✅ **Best Practice**: All service names **SHOULD** be written in PascalCase.

▶️ **Examples**

- ✅ **Good**

```protobuf
// Some example service
service FooService {
  rpc GetSomething(GetSomethingRequest) returns (GetSomethingResponse);
  rpc ListSomething(ListSomethingRequest) returns (ListSomethingResponse);
}
```

- ❌ **Bad**

```protobuf
// Bad snake_case naming
service foo_service {
  (...)
}
// Bad upper snake case naming
service FOO_SERVICE {
  (...)
}
// Bad kebab-case naming, etc..
service foo-service {
  (...)
}
```

---

📝 **Design Tip**: All services **SHOULD** have a comment.

```protobuf
// Comment for service documentation purposes
service FooService {
  rpc GetSomething(GetSomethingRequest) returns (GetSomethingResponse);
  rpc ListSomething(ListSomethingRequest) returns (ListSomethingResponse);
}
```

---

### Enums

✅ **Best Practices**:

- Enums **MUST** have an enum name.
- Enum name **MUST** be written in CamelCase.
- All enums **MUST** have a comment.

▶️ **Examples**

- ✅ **Good**

```protobuf
/**
 * The MyEnumType definition
 * @Enum(id="0", name="ENTRY_ZERO", description="ENTRY_ZERO description")
 * @Enum(id="1", name="ENTRY_ONE", description="ENTRY_ONE description")
 * @Enum(id="2", name="ENTRY_TWO", description="ENTRY_TWO description")
*/
enum MyEnumType {
  ENTRY_ZERO = 0;
  ENTRY_ONE = 1;
  ENTRY_TWO = 2;
}
```

- ❌ **Bad**

```protobuf
// Enum with wrong snake_case naming and no @enum annotation
enum some_other_enum {
  (...)
}
// Enum with wrong kebab-case naming and no @enum annotation
enum yet-another-enum {
  (...)
}
```

---

### Enum fields

✅ **Best Practices**:

- All enum field names **SHOULD** be written in UPPER_SNAKE_CASE.
- Enum field names **SHOULD** be prefixed with their enum name written in UPPER_SNAKE_CASE.
- @Enum **MUST** exist in the enum definition comment for each enum value. On this basis:
  - @Enum **MUST** contain an ID for the enum value.
  - The ID **MUST** be sequential and start with 0.
  - Each @Enum **MUST** have an enum value name.
  - The enum value name **MUST** be written in UPPER_SNAKE_CASE.
  - Each @Enum **MUST** have a description.
  - The description **MUST** be a string.

▶️ **Examples**

- ✅ **Good**

```protobuf
/* Order status enum field. All field names are prefixed and written in UPPER _SNAKE_CASE
 * @Enum(id="0", name="ORDER_STATUS_UNSPECIFIED", description="Unspecified value")
 * @Enum(id="1", name="ORDER_STATUS_CREATED", description="Order is created")
 * @Enum(id="2", name="ORDER_STATUS_PAID", description="Order has been paid")
 * @Enum(id="3", name="ORDER_STATUS_DISPATCHED", description="Order has been dispatched")
*/
enum OrderStatus {
  // Unspecified value
  ORDER_STATUS_UNSPECIFIED = 0;
  // Order created
  ORDER_STATUS_CREATED = 1;
  // Order paid
  ORDER_STATUS_PAID = 2;
  // Order dispatched
  ORDER_STATUS_DISPATCHED = 3;
}
```

- ❌ **Bad** No comment or @Enum annotation. Values are not prefixed by its enumerated type name in UPPER_SNAKE_CASE.

```protobuf
enum OrderStatus {
 CREATED = 0;
 PAID = 1;
 DISPATCHED = 2;
}
```

---

## Protocol Buffer specification design rules

These rules define how Protocol Buffer specifications must be structured to ensure quality, consistency, and maintainability.

### Design rules for fields

Follow these rules when defining fields to ensure the Protocol Buffer specification quality:

✅ **Best Practice**: You **MUST NOT** change the field index.

```protobuf
/* The Corpus enumerated definition
 * @Enum(id="0", name="CORPUS_UNSPECIFIED", description="Unspecified value")
 * @Enum(id="1", name="CORPUS_FIRST", description="First value")
 * @Enum(id="2", name="CORPUS_SECOND", description="Second value")
*/
enum Corpus {
  CORPUS_UNSPECIFIED = 0;
  CORPUS_FIRST = 1;
  CORPUS_SECOND = 2;
}
```

❔ **Why It Matters**

gRPC is schema-less during data transmission, so if anybody changes the fields' order, the consumers won’t be able to receive this information.
If you are defining a Protocol Buffer file for a completely new API, the fields index will be set by this first version.
However, if you are defining a new API version, you should never change the fields index.

---

✅ **Best Practice**: You MUST NOT use the required rule in the protobuf field.

Use the latest AMIGA validations instead.

Also, be very careful with the use of required fields.

▶️ **Examples**

- ✅ **Good**

```protobuf
string product_id = 0 [(amiga.grpc.validation.mandatory) = true]
```

- ❌ **Bad**

```protobuf
required string product_id = 0
```

❔ **Why It Matters**

Required fields were deprecated in proto3, and it is warned across the community to avoid the use of required fields. They break forward and backward compatibility, which is a core principle of protobuf. Adding or removing a required field creates breaking changes, making it impossible to maintain compatibility between new and old versions of a system. Protobuf documentation recommends application-level logic to perform validations for mandatory fields, while treating all of them as optional in .proto specification files.

---

✅ **Best Practice**: You **SHOULD NOT** use default values

The use of default values is discouraged for Protocol Buffer specs. This best practice applies for older specs not using protobuf 3 syntax, since protobuf 3 does not allow it any longer.

▶️ **Examples**

- ✅ **Good**

```protobuf
optional double scaling_factor = 0
```

- ❌ **Bad**

 ```protobuf
 optional double scaling_factor = 0 [default = 1.0];
 ```

❔ **Why It Matters**

Default values are discouraged in Protocol Buffer specs, particularly for scalar fields, because they create an ambiguity: it's impossible to tell if a field was explicitly set to its default value or if it was simply never set at all. This lack of distinction is problematic for backward and forward compatibility, as it can lead to unexpected behavior and data interpretation errors when different versions of a schema are used across systems.

---

✅ **Best Practice**: You **MUST NOT** use `[(amiga.grpc.validation.mandatory) = true]` validation for repeated fields. Use `[(amiga.grpc.validation.min) = 1]` instead.

▶️ **Examples**

- ✅ **Good**

```protobuf
repeated string product_id = 0 [(amiga.grpc.validation.min) = 1]
```

- ❌ **Bad**

```protobuf
repeated string product_id = 0 [(amiga.grpc.validation.mandatory) = true]
```

---

✅ **Best Practice**: For long-running operations, you **MUST** use Google’s `google.longrunning` package.

```protobuf
import "google.longrunning";

// Create a book.
rpc CreateBook(CreateBookRequest) returns (google.longrunning.Operation) {
    (...)
}
```

❔ **Why It Matters**

When a certain method takes too much time to complete, it can return Operation. You can use this to pool for the asynchronous response or pass it down to another API. Any API that returns long-running operations should implement the Operations interface.

---

📝 **Design Tip**: All fields SHOULD have a comment

It's not mandatory, but strongly encouraged to improve specification documentation.

```protobuf
// The expected delivery date
string delivery_date = 0;
```

---
✅ **Best Practice**: All groups **SHOULD** be **avoided** for proto3

Groups were an alternate syntax for nested messages that were removed in proto3. You should avoid them because they are deprecated, were never officially supported in proto3, and lack proper JSON representation. Instead, you should use nested message definitions and field types for clarity and to take advantage of proto3's features and compatibility.

---

### Design rules for field formats

✅ **Best Practice**: You **SHOULD** use UTC date times as specified in ISO8601. (It validates until milliseconds)

The fields should be validated using a regex.

▶️ **Examples**

- ✅ **Good**

```protobuf
message Datetime {
  string value = 0 [ (amiga.grpc.validation.regex) = "^([0-9]{4}-[0-1]{1}[0-9]{1}-[0-3]{1}[0-9]{1}T[0-5]{1}[0-9]{1}:[0-5]{1}[0-9]{1}:[0-5]{1}[0-9]{1}Z)" ];
}

message Date {
  string value = 0 [ (amiga.grpc.validation.regex) = "^([0-9]{4}-[0-1]{1}[0-9]{1}-[0-3]{1}[0-9]{1})" ];
}

message Time {
  string value = 0 [ (amiga.grpc.validation.regex) = "^([0-5]{1}[0-9]{1}:[0-5]{1}[0-9]{1}:[0-5]{1}[0-9]{1}Z)" ]; // 24hs not AM / PM
}
```

---

✅ **Best Practice**: Country codes **SHOULD** be encoded using a string as the base data type, following the ISO 3166 - Alpha-2. This means a two-character country code.

The fields should be validated using a regex.

▶️ **Examples**

- ✅ **Good**

```protobuf
message CountryCode {
  string value = 0 [ (amiga.grpc.validation.regex) = "^[A-Z]{2}$" ];
}
```

---

✅ **Best Practice**: Currency codes SHOULD be encoded following ISO 4217. In particular, the 3-letter code following (ISO 3166 2-letter code + Currency 1-letter code).

The fields should be validated using a regex.

▶️ **Examples**

- ✅ **Good**

```protobuf
message CurrencyCode {
  string value = 0 [ (amiga.grpc.validation.regex) = "[A-Z]{3}$" ];
}
```

---

### Design rules for enums

✅ **Best Practices**:

- Zero value enums **SHOULD** have a specific suffix (e.g., "UNSPECIFIED", "INVALID").
- Enum definitions **SHOULD** have an UNSPECIFIED value at 0.

▶️ **Examples**

- ✅ **Good**

```protobuf
/* Order status enum field. All field names are prefixed and written in UPPER _SNAKE_CASE
 * @Enum(id="0", name="ORDER_STATUS_UNSPECIFIED", description="Unspecified value")
 * @Enum(id="1", name="ORDER_STATUS_CREATED", description="Order is created")
 * @Enum(id="2", name="ORDER_STATUS_PAID", description="Order has been paid")
 * @Enum(id="3", name="ORDER_STATUS_DISPATCHED", description="Order has been dispatched")
*/
enum OrderStatus {
  // Unspecified value
  ORDER_STATUS_UNSPECIFIED = 0;
  // Order created
  ORDER_STATUS_CREATED = 1;
  // Order paid
  ORDER_STATUS_PAID = 2;
  // Order dispatched
  ORDER_STATUS_DISPATCHED = 3;
}
```

- ❌ **Bad**

```protobuf
enum OrderStatus {
 CREATED = 0;
 PAID = 1;
 DISPATCHED = 2;
}
```

---

📝 **Design Tip**: You SHOULD avoid closed enums.

Use string type when possible and document it with the `@Enum` annotation.

▶️ **Examples**

- Using Enum:

```protobuf
enum OrderStatus {
  ORDER_STATUS_UNSPECIFIED = 0;
  ORDER_STATUS_CREATED = 1;
  ORDER_STATUS_PAID = 2;
  ORDER_STATUS_DISPATCHED = 3;
}
```

- Using string:

```protobuf
// Order Status message
Message OrderStatus {
  // @Enum(id="0, name="order_status_value", description="Value for the order status. Current available values are 'created', 'paid', 'dispatched'")
  string order_status_value = 0;
}
```

❔ **Why It Matters**

Using Enum implies a rigid structure that can't be modified without regenerating the code in both sides of the communication. This kind of definition is appropriate for well-know values that are not likely to change.

On the contrary, using string provides a more flexible schema, allowing the introduction of new values without changing the interface. This is more appropriate for temporarily set or likely-changing values.

---

📝 **Design Tip**: If any string attribute needs fixed attributes, they can be defined using @EnumValues and the following structure:

```protobuf
@EnumValues(values = { "one", "two" })
```

▶️ **Example**

```protobuf
message SearchRequest {
  // @EnumValues(values = {"one", "two"})
  string query = 0;
  int32 page_number = 1;
  int32 result_per_page = 2;
}
```

---

✅ **Best Practice**: Documentation. Enums **MUST** be documented using the following structure:

```protobuf
@Enum(id="enum-id", name="enum-entry-name", description="...")
```

- @Enum **MUST** exist on every enum as a leading comment.
- it **MUST** have an ID.
- its ID **MUST** be sequential and start with 0.
- it **MUST** have a enum name.
- its name **MUST** be written in CamelCase.
- it **MUST** have a description.
- its description **MUST** be a string.
- its values **MUST** be written in SNAKE_CASE

▶️ **Examples**

- ✅ **Good**:

  ```protobuf
  /**
  * The MyEnumType definition
  * @Enum(id="0", name="MY_ENUM_TYPE_ENTRY_ZERO", description="MY_ENUM_TYPE_ENTRY_ZERO description")
  * @Enum(id="1", name="MY_ENUM_TYPE_ENTRY_ONE", description="MY_ENUM_TYPE_ENTRY_ONE description")
  * @Enum(id="2", name="MY_ENUM_TYPE_ENTRY_TWO", description="MY_ENUM_TYPE_ENTRY_TWO description")
  **/
  enum MyEnumType {
    MY_ENUM_TYPE_ENTRY_ZERO = 0;
    MY_ENUM_TYPE_ENTRY_ONE = 1;
    MY_ENUM_TYPE_ENTRY_TWO = 2;
  }
  ```

- ❌ **Bad**:

```protobuf
  /**
  * The undocumented MyEnumType definition
  **/
  enum MyEnumType {
    ENTRY_ZERO = 0;
    ENTRY_ONE = 1;
    ENTRY_TWO = 2;
  }
  ```

## Documentation

Documentation is always necessary for a better usability and maintainability of the API. Follow these design tips to enhance protocol buffer specification documentation:

### Comments

📝 **Design Tip**: Leading comments can be used everywhere.

▶️ **Example**

```protobuf
/**
 * This is a leading comment for a message
 */
message SomeMessage {
  // this is another leading comment
  string value = 0;
}
```

---

📝 **Design Tip**: Trailing comments are supported by fields, service methods, and extensions.

▶️ **Example**

```protobuf
message BookingStatusID {
  int32 id = 1; /// Unique booking status ID.
}
```

---

📝 **Design Tip**: Comments can be excluded from the docs using the `@exclude` prefix. Use for internal comments while the spec is being written.

▶️ **Example**

```protobuf
/**
 * @exclude
 * This comment will not be rendered
 */
message ExcludedMessage {
  string id   = 1; // the id of this message.
  string name = 2; // @exclude the name of this message
}
```

## Error handling

The gRPC API **MUST** have all errors well documented. For that purpose, the service error specification must comply with the following criteria.

- it **MUST** have a code.
- its code **MUST** be positive and > 0.
- it **MUST** have a name.
- its name **MUST** be written entirely in UPPER_SNAKE_CASE.
- it **MUST** have a status.
- its status **MUST** be written in SNAKE_CASE.
- its effect **MUST** be a string.
- its description **MUST** be a string.
- its extendedInfo **MUST** be a proto reference

So, the structure to follow will be like this:

```protobuf
@Error(code="integer-error-code", name="ERROR_NAME", status="STATUS_NAME", effect="effect", description="description", extendedInfo="extended-info.proto")
```

▶️ **Example**

```protobuf
/**
 * @Error(code="2", name="UNHANDLED_ERROR", status="INVALID_ARGUMENT", description="Unhandled error")
 * @Error(code="3", name="NOT_FOUND", status="FAILED_PRECONDITION", effect="flow broke", description="Entity not found")
 * @Error(code="4", name="EXTERNAL_RESTRICTION", status="FAILED_PRECONDITION", description="External restriction",
 *  extendedInfo="package.Restrictions")
 */
rpc Submit(package.SubmitRequest) returns (google.protobuf.Empty);
```

Use this table as a reference:

| Attribute    | Description                                                   | Type            | Mandatory |
|--------------|---------------------------------------------------------------|-----------------|-----------|
| code         | Error code defined on the API must be higher than 0.          | Number          | Yes       |
| name         | Error name must be written entirely in UPPER_SNAKE_CASE       | String          | Yes       |
| status       | gRPC code is defined later.                                   | String          | Yes       |
| effect       | Describe the effect of the error.                             | String          | No        |
| description  | Human-readable description.                                   | String          | No        |
| extendedInfo | Extended info of the service exception, reference must exist. | Proto Reference | No        |

## Examples

The protocol buffer definition can provide some examples of how to use the API, as well as examples of fields usage.

✅ **Best Practice**: To provide examples of the RPC methods, you **MUST** provide `@Example` annotations, which have the following structure:

```protobuf
@Example(status='...', request='...', response='...')
```

The following table explains the above structure in detail:

| Attribute  | Description                                                      | Type    | Mandatory |
|------------|------------------------------------------------------------------|---------|-----------|
| status     | The status code, compliant with the gRPC status codes.           | Number  | Yes       |
| request    | The JSON object that represents a valid request.                 | JSON    | No        |
| response   | The JSON object that represents a valid response.                | JSON    | No        |

⚠️ **Do NOT create response examples for rpcs which return google.protobuf.Empty type**

## Pagination

Listable collections **SHOULD** support pagination, even if the results are typically small. In order to define pagination properly, follow these best practices:

✅ **Best Practice**

Your request message ***SHOULD**:

- Define a page_token string field. The client uses this field to request a specific page of the results list.
- Define an int32 page_size field. Clients use this field to specify the maximum number of results to be returned by the server. The server may further constrain the maximum number of results returned in a single page. If the page_size is 0, the server will decide the number of results to be returned.

✅ **Best Practice**

Your response message ***SHOULD**:

- Define a next_page_token string field in the List’s methods response message. This field represents the pagination token, to retrieve the next page of results. If the value is double quotation marks (""), it means no further results for the request.
- ⚠️ **Important: Always use string type for next_page_token field. Avoid using google.protobuf.StringValue type**
- The service **SHOULD** fail the request if the query parameters are not consistent with the page token.

▶️ **Example**

```protobuf
syntax = "proto3";

import "google/protobuf/wrappers.proto";

message PaginationHelper {

  /**
     @Example(value = "0", description = "This field request a specific page of
     the list results, if this field is not present will return the first page")
    */
  google.protobuf.StringValue page_token = 0;

  /**
     @Example(value = "1", description = "This field request the limit of results of the list,
     if this field is not present the server applies a default value")
    */
  google.protobuf.Int32Value page_size = 1;
}

message PaginationResponse {
  /**
    Next page token, this field represents the pagination token, to retrieve
    the next page of results. If the value is "", it means no further results
    for the request
    */
  google.protobuf.StringValue next_page_token = 0;

}
```
