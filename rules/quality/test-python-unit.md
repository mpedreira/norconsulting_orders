---
description: "Inditex Testing Rules for Python Unit Tests"
author: "Productivity Quality Team"
version: 1.0
tags: ["python", "unit-testing", "mutation-testing", "pytest", "unittest.mock", "mutmut", "coverage.py"]
globs: ["**/test_*.py"]
applyTo: "**/test_*.py"
---

# Inditex Testing Rules - Python - Unit Tests

```xml
<strategy>
  <objective>
    Create unit tests for the selected code (module, package or class).
  </objective>
  <steps>
    <step>
      1. ⛔ Before starting, ensure the Amiga Python project installs correctly from the `code/` directory. To do this, use the command "Install dependencies and verify structure".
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
      5. 🔍 After generating the unit tests, ensure they are compliant with Ruff format. Use the command "Format the Code with Ruff".
    </step>
    <step>
      6. 🧪 Execute all the generated unit tests to ensure they pass successfully. Use the command "Run the Unit Tests".
    </step>
    <step>
      7. 📊 Execute mutation tests on all the generated unit tests to ensure the quality and effectiveness of the generated unit tests. Use the command "Run the Mutation Tests".
    </step>
    <step>
      8. 📈 Finally, analyze the results of the mutation tests and make any necessary adjustments to the unit tests to improve their quality and effectiveness.
       💻 Summary is provided in the console output.
       📄 Detailed report is generated in the mutmut_report.html file.
    </step>
    <step>
      9. 🎉 Once all the above steps are completed successfully, review if all the tests follow all the rules, and provide a list of non-compliant tests, if any.
    </step>
  </steps>
  <execution>
    ⚠️ After code changes and before running tests or mutation tests, ensure the format is correct using the formatting command.
    ⚠️ Ensure that each command completes before moving on to the next step.
    ⚠️ Review the output of each command for any errors or issues.
    ⚠️ Always execute commands from the `code/` directory in Amiga Python projects.
  </execution>
  <commands>
    <instructions>
      📝 Replace `{project_name}` with the name of your project directory (e.g., `my_service`).
      📝 Replace `{package_name}` with the package name of the code to be tested (e.g., `my_service.domain.user`).
      📝 Replace `{package_path}` with the package path of the code to be tested (e.g., `my_service/domain/user`).
    </instructions>
    <command>
      <name>Install dependencies and verify structure</name>
      <value>cd code/ && poetry install && poetry run test --collect-only</value>
    </command>
    <command>
      <name>Format the Code with Ruff</name>
      <value>cd code/ && poetry run ruff check {project_name}/ tests/ --fix && poetry run ruff format {project_name}/ tests/</value>
    </command>
    <command>
      <name>Run the Unit Tests</name>
      <value>cd code/ && poetry run test</value>
    </command>
    <command>
      <name>Run the Unit Tests with Coverage</name>
      <value>cd code/ && poetry run verify</value>
    </command>
    <command>
      <name>Run Mutation Tests</name>
      <value>cd code/ && poetry run test-mutation</value>
    </command>
    <command>
      <name>View Mutation Testing Results</name>
      <value>cd code/ && cat mutmut_report.xml | grep -E '(testsuite|testcase)'</value>
    </command>
  </commands>
  <reporting>
    <terminal>
      <description>
        Summary of unit test execution with coverage and mutation tests is provided in the console output.
      </description>
      <output>
        ================================================================================
        - Statistics
        ================================================================================
        >> Line & Branch Coverage: 92% / 90%
        >> 128 tests collected, 128 passed
        >> Mutation: 142 mutants, 120 killed (85%)
        >> Survivors: 22 (15%)
      </output>
    </terminal>
    <html>
      <description>
        Detailed report of unit test execution with coverage and mutation tests is generated in the code/htmlcov/index.html and code/mutmut_report.html files.
      </description>
      <output>
        Coverage: 92% (lines), 90% (branches)
        Mutation: 85% killed
      </output>
    </html>
  </reporting>
</strategy>
```

## **Test Structure and Organization**

### **Directory Structure**

```xml
<rule category="structure" scope="directory">
  <instruction>Tests must be properly named and located</instruction>
  <do>
    ✅ Tests MUST be located in `code/tests/unit/` directory mirroring the structure of `code/{project_name}/`
    ✅ Test file name MUST be the same as the module under test with the prefix `test_` prepended
    ✅ For Amiga Python projects, code must be in `code/{project_name}/` (NOT `src/`)
  </do>
  <dont>
    ❌ DO NOT place tests in different directory structures or use different naming conventions
    ❌ DO NOT use `src/` as root directory (not Amiga Python standard)
    ❌ DO NOT mix unit and integration tests in the same directory
  </dont>
  <example>
    🔔 For a module `code/my_service/domain/user.py`, the test file should be `code/tests/unit/domain/test_user.py`
  </example>
</rule>
```

### **Test Class Structure**

```xml
<rule category="structure" type="class">
  <instruction>Test classes must follow a consistent structure</instruction>
  <do>
    ✅ Order elements as follows: test class, fixtures, test methods, private helper methods
    ✅ Use `class Test{ClassName}:` to group tests for a specific class or module
    ✅ Use fixtures in `conftest.py` for shared test data and mocks
    ✅ Organize tests by method or functionality for better readability
  </do>
  <dont>
    ❌ DO NOT mix the order of class elements
    ❌ DO NOT use heavy frameworks or external dependencies for unit tests
    ❌ DO NOT include integration test setup (databases, external services, authentication, etc.)
  </dont>
  <example>
    🔔
    class TestUserService:

        @pytest.fixture
        def user_repository(self, mocker):
            return mocker.Mock(spec=UserRepository)

        @pytest.fixture
        def user_service(self, user_repository):
            return UserService(user_repository)

        def test_when_valid_data_expect_user_created(self, user_service, user_repository):
            # test implementation

        def test_when_invalid_data_expect_exception(self, user_service):
            # test implementation
  </example>
</rule>
```

## **Test Naming Conventions**

### **Method Naming**

```xml
<rule category="naming" type="method" pattern="when_expect">
  <instruction>Test methods must follow descriptive naming conventions</instruction>
  <do>
    ✅ Use descriptive names following the `test_when_{condition}_expect_{result}` pattern
    ✅ Use snake_case style for method names (Python convention)
    ✅ Be consistent with the chosen pattern across the entire project
  </do>
  <dont>
    ❌ DO NOT include the word "test" redundantly in method names
    ❌ DO NOT use camelCase for test method names
  </dont>
  <example>
    🔔 test_when_user_present_expect_user_found
    🔔 test_when_invalid_email_expect_value_error
  </example>
  <counterexample>
    🔕 test1, test2
    🔕 test_method_a, test_method_b
    🔕 testUserFoundWhenPresentExpectOk
    🔕 test_user_found_when_user_present_expect_user_found
  </counterexample>
</rule>
```

## **Test Method Structure**

### **AAA 3A Pattern (Arrange, Act, Assert)**

```xml
<rule category="structure" type="method" pattern="3A">
  <instruction>Test methods must follow the 3A pattern</instruction>
  <do>
    ✅ Structure ALL test methods using the 3A pattern
    ✅ **Arrange**: Set up the data and mocks needed for the test.
      ☑️ This section includes creating test data and stubbing mock behaviors.
      ☑️ This section can be multiple lines long.
      ☑️ This section can be non-existent if no setup is needed.
    ✅ **Act**: Call the actual function being tested
      ☑️ This section typically contains a single line that invokes the method under test.
    ✅ **Assert**: Check that expected values match actual values
      ☑️ This section includes assertions and mock verifications.
      ☑️ This section can be multiple lines long.
      ☑️ This section can not be non-existent; at least one assertion or verification is required.
    ✅ Each section must be clearly separated by a single empty line
    ✅ Each section should contain all relevant code without empty lines within the section
  </do>
  <dont>
    ❌ DO NOT use comments to separate the three sections (`# Arrange`, `# Act`, `# Assert`)
    ❌ DO NOT leave empty lines within each section
  </dont>
  <example>
    🔔
    def test_when_users_present_expect_ok(self, controller, mocker):
        user1, user2 = user_mother_valid(), user_mother_other()
        mocker.patch.object(query_bus, "ask", return_value=[user1, user2])

        response = controller.find_users()

        assert response is not None
        assert response.status_code == 200
  </example>
  <counterexample>
    🔕
    def test_when_users_present_expect_ok(self, controller, mocker):
        # Arrange
        user1, user2 = user_mother_valid(), user_mother_other()
        mocker.patch.object(query_bus, "ask", return_value=[user1, user2])

        # Act
        response = controller.find_users()

        # Assert
        assert response is not None
        assert response.status_code == 200
  </counterexample>
</rule>
```

## **Test Assertions**

### **Pytest Assertions Usage**

```xml
<rule category="assertions" type="method" pattern="pytest">
  <instruction>Use pytest for assertions in test methods</instruction>
  <do>
    ✅ Use pytest as the primary testing framework with native `assert` statements for their clear failure messages
    ✅ Use `pytest.raises` for exception testing with context manager
    ✅ Use `pytest.approx` for floating-point comparisons
    ✅ Chain multiple assertions when testing related properties
  </do>
  <dont>
    ❌ DO NOT use unittest-style assertions (assertEqual, assertTrue, etc.)
    ❌ DO NOT use try-catch blocks for exception testing
  </dont>
  <example>
    🔔 assert products is not None
    🔔 assert len(products) == 1
    🔔 assert result == pytest.approx(3.14, rel=1e-2)
    🔔
    with pytest.raises(ValueError) as exc:
        Email.of("invalid")
    assert "invalid" in str(exc.value)
  </example>
  <counterexample>
    🔕 self.assertEqual(len(products), 1)
    🔕 self.assertTrue(result is not None)
    🔕 self.assertRaises(ValueError, lambda: Email.of("invalid"))
  </counterexample>
</rule>
```

## **Parameterized Tests**

### **Parameterized Tests Usage**

```xml
<rule category="structure" type="method" pattern="parameterized">
  <instruction>Use Parameterized Tests for multiple input scenarios</instruction>
  <do>
    ✅ Replace multiple similar test methods with parameterized tests
    ✅ Use `@pytest.mark.parametrize` for tests that need to run with multiple input values
    ✅ Provide descriptive `ids` parameter for better test output readability
    ✅ Use descriptive parameter names in the test signature
  </do>
  <dont>
    ❌ DO NOT create separate test methods for each input scenario when parameterized tests can be used
    ❌ DO NOT create multiple identical test methods when parameterization is possible
  </dont>
  <example>
    🔔
    @pytest.mark.parametrize("email", ["", " ", "invalid"], ids=["empty", "blank", "invalid"])
    def test_invalid_email_expect_exception(self, email):
        with pytest.raises(ValueError):
            Email.of(email)
  </example>
  <counterexample>
    🔕
    def test_empty_email_expect_exception(self):
        with pytest.raises(ValueError):
            Email.of("")

    def test_blank_email_expect_exception(self):
        with pytest.raises(ValueError):
            Email.of(" ")

    def test_invalid_email_expect_exception(self):
        with pytest.raises(ValueError):
            Email.of("invalid")
  </counterexample>
</rule>
```

## **Test Data Management**

### **Date and Time**

```xml
<rule category="data" type="method" pattern="date-time">
  <instruction>Manage date and time values in tests effectively</instruction>
  <do>
    ✅ Use fixed values for dates and times to ensure test repeatability
    ✅ Use `freezegun.freeze_time()` for time-dependent logic testing
    ✅ Use `monkeypatch` fixture for patching `datetime.now()` or `time.time()`
    ✅ Be mindful of time zones; use UTC when possible
  </do>
  <dont>
    ❌ DO NOT use `datetime.now()` or `time.time()` values that can change between test runs
  </dont>
  <example>
    🔔 from freezegun import freeze_time
       @freeze_time("2025-10-22 18:45:00")
       def test_time_dependent_logic(self):
           # test implementation
    🔔 def test_with_fixed_time(self, monkeypatch):
           fixed_time = datetime(2025, 10, 22, 18, 45, 0, tzinfo=timezone.utc)
           monkeypatch.setattr("datetime.datetime", lambda: fixed_time)
  </example>
  <counterexample>
    🔕 current_time = datetime.now()
    🔕 timestamp = time.time()
  </counterexample>
</rule>
```

### **Test Data Creation**

```xml
<rule category="data" type="method" pattern="object-mother">
  <instruction>Use Object Mother pattern for test data creation</instruction>
  <do>
    ✅ Use Object Mother pattern for test data creation
    ✅ Create reusable test data mothers for common entities in `tests/mothers/` directory
    ✅ When test data is only relevant to a specific test method, consider creating it directly within that method
    ✅ Use fixtures in `conftest.py` for sharing mothers across test modules
  </do>
  <dont>
    ❌ DO NOT duplicate test data creation across multiple tests
    ❌ DO NOT create mothers in a separate file when they are only used in a single test class
  </dont>
  <example>
    🔔 from tests.mothers.user_mother import user_mother_valid
       user = user_mother_valid()
    🔔 @pytest.fixture
       def valid_user():
           return User(name="John", email="john@example.com")
  </example>
  <counterexample>
    🔕 user = User(name="John", email="john@example.com")
  </counterexample>
</rule>
```

## **Mocking and Verification**

### **Mock Definition**

```xml
<rule category="mocking" type="class">
  <instruction>Use pytest-mock for mocking and verification</instruction>
  <do>
    ✅ Use `pytest-mock` (mocker fixture) as the mocking framework
    ✅ **Preferred**: Create mocks using fixtures with `mocker` parameter
    ✅ Use `mocker.Mock()` or `mocker.Mock(spec=ClassName)` for creating mock objects
    ✅ Instantiate the class under test in a fixture, passing mocks as constructor parameters
  </do>
  <dont>
    ❌ DO NOT use unittest.mock directly; use pytest-mock instead
    ❌ DO NOT create mocks outside of fixtures when they are reused
  </dont>
  <example>
    🔔
    class TestUserService:

        @pytest.fixture
        def user_repository(self, mocker):
            return mocker.Mock(spec=UserRepository)

        @pytest.fixture
        def user_service(self, user_repository):
            return UserService(user_repository)

        def test_when_valid_expect_success(self, user_service, user_repository):
            # test implementation
  </example>
</rule>
```

### **Method Stubbing**

```xml
<rule category="mocking" type="method" pattern="stubbing">
  <instruction>Use pytest-mock for method stubbing</instruction>
  <do>
    ✅ Use `mocker.patch()` for patching functions and methods
    ✅ Use `mocker.patch.object()` for patching object methods
    ✅ Use `return_value` for standard stubbing
    ✅ Use `side_effect` for exception scenarios or complex behavior
  </do>
  <dont>
    ❌ DO NOT over-stub methods that aren't relevant to the test
  </dont>
  <example>
    🔔 mocker.patch.object(user_repository, "find_by_id", return_value=user)
    🔔 mocker.patch.object(user_repository, "save", side_effect=UserAlreadyExists())
    🔔 mocker.patch("my_service.external.api_call", return_value={"status": "ok"})
  </example>
</rule>
```

### **Method Verification**

```xml
<rule category="mocking" type="method" pattern="verification">
  <instruction>Use pytest-mock for method verification</instruction>
  <do>
    ✅ Use `mock.assert_called_once()` to verify single invocation
    ✅ Use `mock.assert_called_once_with()` to verify arguments
    ✅ Use `mock.assert_not_called()` to verify no invocation
    ✅ Use `mock.call_count` and `mock.call_args` for detailed verification
  </do>
  <dont>
    ❌ DO NOT verify interactions that aren't critical to the test
  </dont>
  <example>
    🔔 user_repository.find_by_id.assert_called_once_with(user_id)
    🔔 user_repository.save.assert_not_called()
    🔔 assert user_repository.save.call_count == 2
  </example>
</rule>
```

### **Argument Capturing**

```xml
<rule category="mocking" type="method" pattern="argument-capturing">
  <instruction>Use call_args for capturing method arguments</instruction>
  <do>
    ✅ Use `mock.call_args` to capture the most recent call arguments
    ✅ Use `mock.call_args_list` to capture all call arguments
    ✅ Use `mocker.spy()` to track calls to real objects
    ✅ Verify captured arguments with native assertions
  </do>
  <dont>
    ❌ DO NOT capture arguments unless verification is necessary
  </dont>
  <example>
    🔔 user_repository.save.assert_called_once()
       args, kwargs = user_repository.save.call_args
       assert args[0].name == "John Doe"
    🔔 spy = mocker.spy(service, "create")
       service.create(user_mother_valid())
       assert spy.call_count == 1
  </example>
</rule>
```

### **Spying**

```xml
<rule category="mocking" type="method" pattern="spying">
  <instruction>Use mocker.spy to track interactions with real objects</instruction>
  <do>
    ✅ Use `mocker.spy(obj, "method")` when you need to call real methods but still want to track interactions
    ✅ Prefer mocks over spies when full control is needed
  </do>
  <dont>
    ❌ DO NOT overuse spies; use mocks when possible
  </dont>
  <example>
    🔔 spy = mocker.spy(user_service, "_validate_email")
       user_service.create_user(user_data)
       spy.assert_called_once()
  </example>
</rule>
```

### **Async Mocking**

```xml
<rule category="mocking" type="method" pattern="async-mocking">
  <instruction>Use pytest-mock for mocking asynchronous code</instruction>
  <do>
    ✅ Use `@pytest.mark.asyncio` decorator for async tests
    ✅ Use `mocker.AsyncMock()` for async mocks (preferred)
    ✅ Use `mocker.patch(..., new_callable=mocker.AsyncMock)` for patching async functions
    ✅ Verify async calls with `await` assertions
  </do>
  <dont>
    ❌ DO NOT use regular Mock for async functions
    ❌ DO NOT import AsyncMock directly from unittest.mock when using pytest-mock
  </dont>
  <example>
    🔔
    @pytest.mark.asyncio
    async def test_when_ok_expect_data(self, mocker):
        mock_get = mocker.patch("my_service.http.get", new_callable=mocker.AsyncMock, return_value={"ok": True})
        
        data = await fetch_data("http://example/")
        
        assert data["ok"] is True
        mock_get.assert_awaited_once()
  </example>
</rule>
```

### **Static Methods**

```xml
<rule category="mocking" type="method" pattern="static-mocking">
  <instruction>Use mocker.patch for mocking module-level functions and static methods</instruction>
  <do>
    ✅ Use `mocker.patch()` for patching module-level functions
    ✅ Use full module path when patching
    ✅ Keep patching scope as narrow as possible (use fixture scope or within test)
  </do>
  <dont>
    ❌ DO NOT leave patches active beyond the test scope
  </dont>
  <example>
    🔔 mocker.patch("my_service.utils.generate_id", return_value="fixed-id")
    🔔 @pytest.fixture
       def mock_uuid(self, mocker):
           return mocker.patch("uuid.uuid4", return_value="fixed-uuid")
  </example>
</rule>
```

## **Code Formatting**

### **Code Formatting**

```xml
<rule category="formatting" type="class">
  <instruction>Code must follow Ruff formatting conventions</instruction>
  <do>
    ✅ Code must follow Ruff formatting conventions (Amiga Python CI 2.0+ standard)
    ✅ Use IDE Ruff extension for on-the-fly formatting (if available)
    ✅ Use `poetry run ruff format` to format code before committing
    ✅ Use `poetry run ruff check --fix` to automatically fix linting issues
  </do>
  <dont>
    ❌ DO NOT commit code that does not adhere to formatting rules
    ❌ DO NOT use other formatters (black, autopep8) in Amiga Python projects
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
    ✅ Ensure all code follows the Ruff format conventions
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
    ✅ Ensure each test module covers at least 80% of the code it tests
    ✅ Ensure each test module covers at least 80% of the branches in the code it tests
    ✅ Ensure each test module achieves at least 80% mutation coverage in the code it tests
    ✅ Use pytest-cov for code coverage measurement
    ✅ Use mutmut for mutation testing
  </do>
  <dont>
    ❌ DO NOT ignore line coverage below 80%
    ❌ DO NOT ignore branch coverage below 80%
    ❌ DO NOT ignore mutation coverage below 80%
  </dont>
</rule>
```
