---
description: "Inditex Testing Rules for Go Unit Tests"
usage: "From copilot, you can select a module, package or class and use the command 'execute strategy from test-go-unit.md' to generate unit tests following these rules."
author: "Productivity Quality Team"
version: 1.0
tags: ["go", "unit-testing", "mutation-testing", "testify", "mock", "go-mutesting", "cover"]
globs: ["**/*_test.go"]
applyTo: "**/*_test.go"
---

# Inditex Testing Rules - Go - Unit Tests

```xml
<strategy>
  <objective>
    Create unit tests for the selected code (module, package or class).
  </objective>
  <steps>
    <step>
      1. ⛔ Before starting, ensure the Amiga Go project installs correctly from the `code/` directory. To do this, use the command "Install dependencies and verify structure".
    </step>
    <step>
      2. 📄 Review the code structure of the selected code to be tested and the rules defined in this document and make an implementation proposal.
    </step>
    <step>
      3. ⏳ Wait for confirmation of the implementation proposal before generating the unit tests.
    </step>
    <step>
      4. ✅ Once confirmed, generate the unit tests following all the rules defined in this document.
    </step>
    <step>
      5. 🔍 After generating the unit tests, ensure they are compliant with gofmt format. Use the command "Format the Code with gofmt".
    </step>
    <step>
      6. 🧪 Execute all the generated unit tests to ensure they pass successfully. Use the command "Run the Unit Tests".
    </step>
    <step>
      7. ✅ Ensure that all the generated unit tests pass successfully.
    </step>
    <step>
      8. 📊 Execute mutation tests on all the generated unit tests to ensure the quality and effectiveness of the generated unit tests. If the IDE has built-in support for running mutation tests, use it. Otherwise, use the command "Run the Mutation Tests".
    </step>
    <step>
      9. 📈 Finally, analyze the results of the mutation tests and make any necessary adjustments to the unit tests to improve their quality and effectiveness.
       💻 Summary is provided in the console output.
       📄 Detailed report is generated in the report.json file.
    </step>
    <step>
      10. 🎉 Once all the above steps are completed successfully, review if all the tests follow all the rules, and provide a list of non-compliant tests, if any.
    </step>
  </steps>
  <execution>
    ⚠️ After code changes and before running tests, ensure the format is correct using the formatting command.
    ⚠️ Ensure that each command completes before moving on to the next step.
    ⚠️ Review the output of each command for any errors or issues.
  </execution>
  <commands>
    <instructions>
      📝 Replace `{module-name}` with the name of the Go module containing the code to be tested.
      📝 Replace `{package_path}` with the package path of the code to be tested (e.g., `internal/users/domain` or `internal/users/apirest/controller`).
    </instructions>
    <command>
      <name>Install dependencies and verify structure</name>
      <value>cd code/ && make deps && make tidy && make vet && make build</value>
    </command>
    <command>
      <name>Format the Code with gofmt</name>
      <value>cd code/ && make fmt</value>
    </command>
    <command>
      <name>Run the Unit Tests</name>
      <value>cd code/ && make test</value>
    </command>
    <command>
      <name>Run the Mutation Tests</name>
      <value>cd code/ && go-mutesting ./... --config go-mutesting-config.yml</value>
    </command>
  </commands>
  <reporting>
    <terminal>
      <description>
        Summary of unit test execution with coverage and mutation tests is provided in the console output.
      </description>
      <output>
        The mutation score is 0.724907 (195 passed, 74 failed, 19 duplicated, 0 skipped, total is 269)
      </output>
    </terminal>
    <json>
      <description>
        Detailed report of unit test execution with coverage and mutation tests is generated in the code/report.json file.
      </description>
      <output>
      {
        "stats": {
          "totalMutantsCount": 269,
          "killedCount": 195,
          "notCoveredCount": 0,
          "escapedCount": 74,
          "errorCount": 0,
          "skippedCount": 0,
          "timeOutCount": 0,
          "msi": 0.72490706319,
          "mutationCodeCoverage": 0,
          "coveredCodeMsi": 0
        },
        "escaped": [
          {
            "mutator": {
              ...
      </output>
    </json>
  </reporting>
</strategy>
```

## **Test Structure and Organization**

### **Directory Structure**

```xml
<rule category="structure" scope="directory">
  <instruction>Tests must be properly named and located</instruction>
  <do>
    ✅ Tests MUST be located inside the same package as the code under test
    ✅ Test file name MUST be the same as the class under test with the suffix `_test.go` appended
    ✅ For Amiga Go projects, code must be in `code/internal/` (NOT `src/`)
  </do>
  <dont>
    ❌ DO NOT place tests in different directory structures or use different naming conventions
  </dont>
  <example>
    🔔 For a module `code/internal/my_service/domain/user.go`, the test file should be `code/internal/my_service/domain/user_test.go`
  </example>
</rule>
```

### **Test Class Structure**

```xml
<rule category="structure" type="function">
  <instruction>Test functions must follow a consistent structure and naming</instruction>
  <do>
    ✅ Use `func Test{FunctionName}(t *testing.T)` for individual test functions
    ✅ Use table-driven tests with `tests := []struct{...}` for multiple test cases
    ✅ Order elements as follows: test data setup, table-driven test cases, test execution loop
    ✅ Group related tests by functionality using descriptive test function names
  </do>
  <dont>
    ❌ DO NOT mix different test approaches within the same test function
    ❌ DO NOT use heavy frameworks or external dependencies for unit tests
    ❌ DO NOT include integration test setup (databases, external services, authentication, etc.)
  </dont>
  <example>
    🔔
    func TestUserService_CreateUser(t *testing.T) {
        tests := []struct {
            name           string
            userData       UserData
            mockSetup      func(*MockUserRepository)
            expectedResult *User
            expectedError  string
        }{
            {
                name: "successful user creation with valid data",
                userData: UserData{
                    Name:  "John Doe",
                    Email: "john@example.com",
                },
                mockSetup: func(mockRepo *MockUserRepository) {
                    mockRepo.On("Save", mock.AnythingOfType("*User")).Return(nil)
                },
                expectedResult: &User{
                    Name:  "John Doe",
                    Email: "john@example.com",
                },
                expectedError: "",
            },
            {
                name: "failure with invalid email format",
                userData: UserData{
                    Name:  "John Doe",
                    Email: "invalid-email",
                },
                mockSetup: func(mockRepo *MockUserRepository) {
                    // No mock setup needed for validation error
                },
                expectedResult: nil,
                expectedError:  "invalid email format",
            },
        }

        for _, tt := range tests {
            t.Run(tt.name, func(t *testing.T) {
                mockRepo := new(MockUserRepository)
                tt.mockSetup(mockRepo)
                userService := NewUserService(mockRepo)

                result, err := userService.CreateUser(tt.userData)

                if tt.expectedError != "" {
                    assert.Error(t, err)
                    assert.Contains(t, err.Error(), tt.expectedError)
                    assert.Nil(t, result)
                } else {
                    assert.NoError(t, err)
                    assert.Equal(t, tt.expectedResult.Name, result.Name)
                    assert.Equal(t, tt.expectedResult.Email, result.Email)
                }

                mockRepo.AssertExpectations(t)
            })
        }
    }
  </example>
</rule>
```

## **Test Naming Conventions**

### **Function Naming**

```xml
<rule category="naming" type="function" pattern="TestFunction">
  <instruction>Test functions must follow Go naming conventions and descriptive patterns</instruction>
  <do>
    ✅ Use `Test{FunctionName}` pattern for testing standalone functions
    ✅ Use `Test{FunctionName}_{Scenario}` pattern for testing specific scenarios or complex behaviors
    ✅ Use PascalCase for test function names (Go convention)
    ✅ Use descriptive scenario names that explain the test purpose
    ✅ Group related tests with common prefix (e.g., `TestGetFailedSteps`, `TestGetFailedSteps_EdgeCases`)
    ✅ Use natural language descriptions in table-driven test case names
    ✅ Be consistent with the chosen pattern across the entire project
  </do>
  <dont>
    ❌ DO NOT use snake_case for Go function names
    ❌ DO NOT use generic names like Test1, Test2
    ❌ DO NOT include redundant "test" prefix in table-driven test case names
    ❌ DO NOT make function names excessively long
  </dont>
  <example>
    🔔 Test function names:
    func TestJobCollect_BasicTransition(t *testing.T)
    func TestJobCollect_SkippedJob(t *testing.T)
    func TestGetFailedSteps(t *testing.T)
    func TestGetFailedSteps_EdgeCases(t *testing.T)

    🔔 Table-driven test case names:
    {
        name: "new job - null to queued",
        name: "valid transition - queued to in_progress",
        name: "empty string returns -1",
    }
  </example>
  <counterexample>
    🔕 test1, test2
    🔕 test_job_collect_basic_transition
    🔕 testJobCollectBasicTransition
    🔕 TestJobCollect_WhenValidTransition_ExpectSuccess
  </counterexample>
</rule>
```

## **Test Method Structure**

### **AAA 3A Pattern (Arrange, Act, Assert)**

```xml
<rule category="structure" type="function" pattern="3A">
  <instruction>Test functions must follow the 3A pattern with optional comments for clarity</instruction>
  <do>
    ✅ Structure ALL test functions using the 3A pattern
    ✅ **Arrange**: Set up the data and mocks needed for the test
      ☑️ This section includes creating test data, mocks, and test app setup
      ☑️ This section can be multiple lines long
      ☑️ This section can be non-existent if no setup is needed
    ✅ **Act**: Call the actual function being tested
      ☑️ This section typically contains a single line that invokes the function under test
    ✅ **Assert**: Check that expected values match actual values
      ☑️ This section includes assertions and mock verifications
      ☑️ This section can be multiple lines long
      ☑️ This section MUST contain at least one assertion or verification
    ✅ Each section must be clearly separated by a single empty line
    ✅ Each section should contain all relevant code without empty lines within the section
  </do>
  <dont>
    ❌ DO NOT use comments to separate the three sections (`# Arrange`, `# Act`, `# Assert`)
    ❌ DO NOT leave empty lines within each section
  </dont>
  <example>
    🔔
    t.Run(tt.name, func(t *testing.T) {
        testO11y := metricstest.NewTestO11y(t)
        app, shutdown := amiga.NewTestServiceApp(amiga.WithConfigYaml(`test: test`))
        defer shutdown()
        mockPersister := &persister.MockPersister{}
        mockPersister.On("GetWorkflowJobByID", context.Background(), tt.event.Workflow_job.Id).Return(nil, nil)

        err := JobCollect(log.NewMockZapDebugLogger(), app, mockPersister, tt.event)

        if tt.expectError {
            assert.Error(t, err)
        } else {
            assert.NoError(t, err)
        }
    })
  </example>
  <counterexample>
    🔕
    t.Run(tt.name, func(t *testing.T) {
        // Arrange
        testO11y := metricstest.NewTestO11y(t)
        app, shutdown := amiga.NewTestServiceApp(amiga.WithConfigYaml(`test: test`))
        defer shutdown()
        mockPersister := &persister.MockPersister{}
        mockPersister.On("GetWorkflowJobByID", context.Background(), tt.event.Workflow_job.Id).Return(nil, nil)

        // Act
        err := JobCollect(log.NewMockZapDebugLogger(), app, mockPersister, tt.event)

        // Assert
        if tt.expectError {
            assert.Error(t, err)
        } else {
            assert.NoError(t, err)
        }
    })
  </counterexample>
</rule>
```

## **Test Assertions**

### **Testify Assertions Usage**

```xml
<rule category="assertions" type="function" pattern="testify">
  <instruction>Use testify/assert for assertions in test functions</instruction>
  <do>
    ✅ Use `testify/assert` as the primary assertion library for clear failure messages
    ✅ Use `assert.Error(t, err)` and `assert.NoError(t, err)` for error checking
    ✅ Add optional description messages as the last parameter for complex assertions
    ✅ Use `require` package instead of `assert` when test should stop immediately on failure
  </do>
  <dont>
    ❌ DO NOT use panic for test failures
    ❌ DO NOT ignore the `t *testing.T` parameter in assertions
    ❌ DO NOT mix `assert` and `require` inconsistently
  </dont>
  <example>
    🔔 assert.Equal(t, expected, actual)
    🔔 assert.NotNil(t, result, "Result should never be nil, even when empty")
    🔔 require.NoError(t, err, "Setup must succeed")
    🔔
    if tt.expectError {
        assert.Error(t, err)
        assert.Contains(t, err.Error(), "invalid email")
    } else {
        assert.NoError(t, err)
    }

  </example>
  <counterexample>
    🔕
    if tt.expectError {
        if err == nil {
            panic("expected an error but got nil")
        }
        if !strings.Contains(err.Error(), "invalid email") {
            panic("error message does not contain expected text")
        }
    } else {
        if err != nil {
            panic(fmt.Sprintf("unexpected error: %v", err))
        }
    }
  </counterexample>
</rule>
```

## **Table-Driven Tests**

### **Table-Driven Tests Usage**

```xml
<rule category="structure" type="function" pattern="table-driven">
  <instruction>Use table-driven tests for multiple input scenarios</instruction>
  <do>
    ✅ Use table-driven tests with `tests := []struct{...}` for functions with multiple test cases
    ✅ Define a `name` field in each test case for descriptive output using `t.Run()`
    ✅ Include all necessary input parameters and expected outputs in the struct
    ✅ Use descriptive field names that clearly indicate their purpose
    ✅ Group related test cases logically (e.g., success cases first, then error cases)
    ✅ Use `t.Run(tt.name, func(t *testing.T) {...})` to create subtests
    ✅ Add a `description` field for complex scenarios that need additional context
  </do>
  <dont>
    ❌ DO NOT create separate test functions for each input scenario when table-driven tests can be used
    ❌ DO NOT use ambiguous or generic names for test cases
    ❌ DO NOT forget the `name` field in test case structs
    ❌ DO NOT mix unrelated test scenarios in the same table
  </dont>
  <example>
    🔔
    func TestGetDatePlaceholderValue(t *testing.T) {
        tests := []struct {
            name     string
            input    string
            expected string
        }{
            {
                name:     "empty string returns -1",
                input:    "",
                expected: "-1",
            },
            {
                name:     "valid timestamp passes through",
                input:    "2025-07-01T12:00:00Z",
                expected: "2025-07-01T12:00:00Z",
            },
            {
                name:     "non-empty arbitrary string passes through",
                input:    "not-a-date",
                expected: "not-a-date",
            },
        }

        for _, tt := range tests {
            t.Run(tt.name, func(t *testing.T) {
                got := getDatePlaceholderValue(tt.input)
                assert.Equal(t, tt.expected, got)
            })
        }
    }
  </example>
  <counterexample>
    🔕
    tests := []struct {
        input    string
        expected string
    }{
        {input: "", expected: "-1"},
    }
    for _, tt := range tests {
        t.Run("", func(t *testing.T) { // Empty or missing name
            // test code
        })
    }

    tests := []struct {
        name string
        // ...
    }{
        {name: "test1"},
        {name: "test2"},
        {name: "case3"},
    }
  </counterexample>
</rule>
```

## **Test Data Management**

### **Date and Time**

```xml
<rule category="data" type="function" pattern="date-time">
  <instruction>Manage date and time values in tests effectively</instruction>
  <do>
    ✅ Use fixed values for dates and times to ensure test repeatability
    ✅ For time-dependent logic, use dependency injection with a clock interface
    ✅ Be mindful of time zones; use UTC when possible
  </do>
  <dont>
    ❌ DO NOT use `time.Now()` that can change between test runs
    ❌ DO NOT use `time.Local` that may vary across environments
  </dont>
  <example>
    🔔 timestamp, _ := time.Parse(time.RFC3339, "2025-10-22T18:45:00Z")
    🔔 fixedTime := time.Date(2025, 10, 22, 18, 45, 0, 0, time.UTC)
    🔔
    type Clock interface {
        Now() time.Time
    }
    type FixedClock struct { fixedTime time.Time }
    func (c *FixedClock) Now() time.Time { return c.fixedTime }
  </example>
  <counterexample>
    🔕 timestamp := time.Now()
    🔕 timestamp := time.Date(2025, 10, 22, 18, 45, 0, 0, time.Local)
  </counterexample>
</rule>
```

### **Test Data Creation**

```xml
<rule category="data" type="function" pattern="test-builders">
  <instruction>Use builder functions or test helpers for test data creation</instruction>
  <do>
    ✅ Create reusable builder functions for common test entities in the same test file or a separate `testdata` package
    ✅ Use descriptive function names like `newValidUser()`, `newUserWithEmail()` for test data builders
    ✅ When test data is only relevant to a specific test method, consider creating it directly within that method
    ✅ For complex objects, use the builder pattern or functional options
  </do>
  <dont>
    ❌ DO NOT duplicate test data creation across multiple tests
    ❌ DO NOT create helper functions in a separate package when they are only used in one test file
    ❌ DO NOT over-engineer test data creation for simple objects
  </dont>
  <example>
    🔔 user := NewUserBuilder().WithName("Jane").Build()
  </example>
  <counterexample>
    🔕
    func TestCreateUser(t *testing.T) {
        user := &User{Name: "John", Email: "john@example.com", Age: 30}
        // test logic
    }
    func TestUpdateUser(t *testing.T) {
        user := &User{Name: "John", Email: "john@example.com", Age: 30}
        // test logic
    }
  </counterexample>
</rule>
```

## **Concurrency Testing**

### **Goroutines and Concurrency Testing**

<rule category="testing" type="concurrency" pattern="goroutines">
  <instruction>Test concurrent code safely and deterministically</instruction>
  <do>
    ✅ Use `sync.WaitGroup` to coordinate goroutines in tests
    ✅ Use channels to signal completion and pass results from goroutines
    ✅ Test race conditions with `go test -race`
    ✅ Use timeouts to prevent tests from hanging indefinitely
    ✅ Use `t.Parallel()` for tests that can run concurrently
  </do>
  <dont>
    ❌ DO NOT use `time.Sleep()` to wait for goroutines
    ❌ DO NOT ignore race conditions detected by race detector
    ❌ DO NOT create goroutines in tests without proper cleanup
  </dont>
  <example>
    🔔
    func TestConcurrentAccess(t *testing.T) {
        t.Parallel()
        service := NewService()
        var wg sync.WaitGroup

        for i := 0; i < 10; i++ {
            wg.Add(1)
            go func(id int) {
                defer wg.Done()
                result, err := service.Process(id)
                assert.NoError(t, err)
                assert.NotNil(t, result)
            }(i)
        }

        wg.Wait()
    }
  </example>
  <counterexample>
    🔕
    go service.Process(data)
    time.Sleep(100 * time.Millisecond) // Unreliable
    assert.True(t, service.IsComplete())
  </counterexample>
</rule>

## **Mocking and Verification**

### **Mock Definition**

```xml
<rule category="mocking" type="function">
  <instruction>Use testify/mock for mocking and verification</instruction>
  <do>
    ✅ Use `testify/mock` as the primary mocking framework
    ✅ Create mock structs that embed `mock.Mock` and implement the interface being mocked
    ✅ Use `new(MockInterface)` or `&MockInterface{}` to instantiate mocks in tests
    ✅ Use `mock.Anything` for parameters you don't need to match specifically
    ✅ Use `mock.AnythingOfType("string")` for type-based matching
  </do>
  <dont>
    ❌ DO NOT create mocks without embedding `mock.Mock`
    ❌ DO NOT forget to call `AssertExpectations(t)` to verify mock calls
    ❌ DO NOT define expectations that won't be called (unless using `.Maybe()`)
  </dont>
  <example>
    🔔
    type MockUserRepository struct {
        mock.Mock
    }

    func (m *MockUserRepository) Save(user *User) error {
        args := m.Called(user)
        return args.Error(0)
    }

    func (m *MockUserRepository) FindByID(id string) (*User, error) {
        args := m.Called(id)
        if args.Get(0) == nil {
            return nil, args.Error(1)
        }
        return args.Get(0).(*User), args.Error(1)
    }
  </example>
  <counterexample>
    🔕
    type IncompleteMockUserRepository struct {
        // Missing embedding of mock.Mock
    }
  </counterexample>
</rule>
```

### **Method Stubbing**

```xml
<rule category="mocking" type="function" pattern="stubbing">
  <instruction>Use testify/mock for method stubbing and behavior definition</instruction>
  <do>
    ✅ Use `On()` method to define mock behavior for specific method calls
    ✅ Use `Return()` to specify return values for stubbed methods
    ✅ Use `Return(error)` or multiple returns for methods with multiple return values
    ✅ Use `.Once()`, `.Twice()`, `.Times(n)` to specify call count expectations
    ✅ Use `.Maybe()` for methods that may or may not be called
  </do>
  <dont>
    ❌ DO NOT stub methods that aren't relevant to the test
    ❌ DO NOT use `.Once()` without verifying with `AssertExpectations(t)`
  </dont>
  <example>
    mockRepo.On("FindByID", "123").Return(&User{Name: "John"}, nil)
  </example>
</rule>
```

### **Method Verification**

```xml
<rule category="mocking" type="function" pattern="verification">
  <instruction>Use testify/mock for method verification</instruction>
  <do>
    ✅ Use `AssertExpectations(t)` to verify all mock expectations were met
    ✅ Use `AssertCalled(t, methodName, arguments...)` for specific method call verification
    ✅ Use `AssertNotCalled(t, methodName, arguments...)` to verify a method was not called
    ✅ Use `AssertNumberOfCalls(t, methodName, n)` to verify exact call count
    ✅ Combine with `.Once()`, `.Twice()`, `.Times(n)` when defining expectations for automatic verification
    ✅ Always call verification methods in the Assert section of your test
  </do>
  <dont>
    ❌ DO NOT forget to verify mock expectations - always call `AssertExpectations(t)`
    ❌ DO NOT verify interactions that aren't critical to the test
    ❌ DO NOT use verification without first defining expectations with `On()`
  </dont>
  <example>
    🔔 mockRepo.AssertExpectations(t)
  </example>
</rule>
```

### **Argument Capturing**

```xml
<rule category="mocking" type="function" pattern="argument-capturing">
  <instruction>Use testify/mock for capturing and verifying method arguments</instruction>
  <do>
    ✅ Use `mock.MatchedBy()` with a custom function to capture and verify arguments
    ✅ Use `mock.AssertCalled()` with specific argument values for simple verification
    ✅ Verify captured arguments with testify assertions
  </do>
  <dont>
    ❌ DO NOT capture arguments unless verification is necessary
  </dont>
  <example>
    🔔
    mockRepo.On("Save", mock.MatchedBy(func(u *User) bool {
        return u.Name == "John Doe" && u.Email == "john@example.com"
    })).Return(nil)
  </example>
</rule>
```

### **Context Handling**

```xml
<rule category="mocking" type="context" pattern="context-handling">
  <instruction>Properly handle context.Context in test mocks</instruction>
  <do>
    ✅ Use `context.Background()` in tests unless testing timeout/cancellation behavior
    ✅ Use `context.WithTimeout()` or `context.WithCancel()` when testing context cancellation
    ✅ Always include `context.Context` as first parameter in mock expectations when function requires it
    ✅ Use `mock.Anything` for context parameter when context value doesn't matter
  </do>
  <dont>
    ❌ DO NOT ignore context parameters in mock expectations
    ❌ DO NOT create contexts with production timeouts in unit tests
  </dont>
  <example>
    🔔
    mockRepo.On("FindByID", context.Background(), "user-123").Return(&User{}, nil)
    mockRepo.On("Save", mock.Anything, mock.AnythingOfType("*User")).Return(nil)
  </example>
  <counterexample>
    🔕
    // Ignoring context in mock
    mockRepo.On("FindByID", "user-123").Return(&User{}, nil) // Missing context parameter
  </counterexample>
</rule>
```

## **Code Formatting**

### **Code Formatting**

```xml
<rule category="formatting" type="function">
  <instruction>Code must follow Go formatting conventions</instruction>
  <do>
    ✅ Code must follow `gofmt` formatting conventions (standard Go formatting)
    ✅ Use `make fmt` to format code before committing
    ✅ Use `make vet` to run `go vet` for common errors
  </do>
  <dont>
    ❌ DO NOT commit code that does not adhere to `gofmt` formatting
    ❌ DO NOT ignore `go vet` warnings
    ❌ DO NOT use alternative formatters that conflict with `gofmt`
  </dont>
</rule>
```

## **Code Coverage and Quality**

### **Quality** (all tests must pass, ...)

```xml
<rule category="quality" type="tests">
  <instruction>Code must meet quality standards</instruction>
  <do>
    ✅ Ensure all tests pass successfully
    ✅ Ensure all code follows the code format conventions
    ✅ Ensure no SonarQube Issues are detected in the tests (if IDE supports SonarQube analysis)
  </do>
  <dont>
    ❌ DO NOT ignore failing tests
    ❌ DO NOT ignore code format violations
    ❌ DO NOT ignore SonarQube Issues in the tests
  </dont>
</rule>
```

### **Code Coverage**

```xml
<rule category="quality" type="coverage">
  <instruction>Code must meet coverage thresholds</instruction>
  <do>
    ✅ Ensure each test file covers at least 80% of the code it tests
    ✅ Ensure each test file covers at least 80% of the branches in the code it tests
    ✅ Ensure each test file achieves at least 80% mutation coverage in the code it tests
    ✅ Use `make coverage` for code coverage measurement
    ✅ Use `go-mutesting` for mutation testing
  </do>
  <dont>
    ❌ DO NOT ignore line coverage below 80%
    ❌ DO NOT ignore branch coverage below 80%
    ❌ DO NOT ignore mutation coverage below 80%
  </dont>
</rule>
```
