---
name: quality-test-java-unit
description: "Inditex Testing Rules for Java Unit Tests"
applyTo: "**/*Test.java"
---

# Inditex Testing Rules - Java - Unit Tests

## Purpose

These rules define mandatory standards for Java unit tests at Inditex. They ensure that all unit tests are:
- **Consistent** - following JUnit 5, Mockito, and AssertJ conventions across all projects
- **Maintainable** - using clear naming, structure, and test data patterns
- **Reliable** - producing deterministic, repeatable results with proper coverage

Apply these rules when generating, reviewing, or improving unit tests for any Java class, package, or module.

## Java Testing Rules

### **Test Review Guidelines**

When operating in **REVIEW MODE**, apply these guidelines:

#### **Compliance Reporting**

```xml
<rule category="review" type="compliance">
  <instruction>When reviewing existing tests, provide actionable feedback</instruction>
  <do>
    ✅ Show "Compliance Score": Percentage of rules followed (rules_followed / total_applicable_rules) × 100. e.g., "85% compliant - 34/40 rules"
    ✅ Show "Severity Breakdown": Count of Critical/Major/Minor violations
    ✅ Prioritize violations by Rule severity.
      - 🔴 **Critical**
      - 🟡 **Major**
      - 🟢 **Minor**
    ✅ Group similar violations to avoid repetition (e.g., "10 test methods don't follow naming convention")
    ✅ Cite specific line numbers or code snippets when identifying violations
    ✅ Show "Missing Coverage": Uncovered methods, branches, or scenarios
    ✅ Show "Additional Tests": New test cases needed for complete coverage
    ✅ Show "Proposed Improvements": Specific changes to align with rules (with before/after examples)
    ✅ Show "Positive Aspects": Acknowledge what is already well-implemented to provide balanced feedback and encourage good practices
    ✅ Always run coverage and mutation tests on existing code to assess quality
  </do>
  <dont>
    ❌ DO NOT make changes without presenting a detailed proposal first
    ❌ DO NOT delete or modify tests without explicit user approval
    ❌ DO NOT criticize without offering concrete solutions
    ❌ DO NOT overlook positive aspects of the existing implementation
  </dont>
  <example>
    🔔 **Compliance Report Example:**

    **Overall Score: 75% Compliant (30/40 rules)**

    **Severity Breakdown:**
    - 🔴 Critical: 2 violations
    - 🟡 Major: 5 violations
    - 🟢 Minor: 3 violations

    ...

    X. [Line YY] `test1()` does not follow `when_expect` naming pattern
    - **Rule**: ...
    - **Fix**: ...

    ...
  </example>
</rule>
```

#### **Freshness of Review**

```xml
<rule category="review" type="freshness">
  <instruction>Every execution must evaluate all rules independently from scratch</instruction>
  <do>
    ✅ On every workflow execution, evaluate ALL rules from scratch against the current state of the code
    ✅ Ignore any previous reviews, proposals, or compliance scores from the same conversation session
    ✅ Re-read all target files at the start of each execution - do not rely on cached or remembered file contents
    ✅ Recalculate the compliance score based solely on the current code
  </do>
  <dont>
    ❌ DO NOT assume previous violations have been fixed without verifying the current code
    ❌ DO NOT carry over compliance scores or violation counts from prior executions
    ❌ DO NOT skip rules because they were checked in a previous run
    ❌ DO NOT reference previous review results when presenting the current compliance report
  </dont>
</rule>
```

### **Test Structure**

#### **Directory Structure**

```xml
<rule category="structure" type="directory" severity="critical">
  <instruction>Tests must be properly named and located</instruction>
  <do>
    ✅ Tests MUST be located in the same package as the class under test in the `src/test/java` directory
    ✅ Test class name MUST be the same as the class under test with the suffix `Test` appended
  </do>
  <dont>
    ❌ DO NOT place tests in different packages or use different naming conventions
  </dont>
  <example>
    🔔 For a class `src/main/java/com/inditex/artifact/users/apirest/controller/UserController.java`, the test class should be `src/test/java/com/inditex/artifact/users/apirest/controller/UserControllerTest.java`
  </example>
</rule>
```

#### **Test Class Structure**

```xml
<rule category="structure" type="class">
  <instruction>Test classes must follow a consistent structure</instruction>
  <do>
    ✅ Mockito Extension Annotation if applicable
    ✅ Order elements as follows: tested object, mocks (mock, spy, captors), before methods, after methods, tests, private methods
    ✅ Organize tests by method using `@Nested` classes for better readability.
    ✅ For the Nested class name use the method name as the nested class name with first letter capitalized, e.g., `class Method { ... }`.
    ✅ For the Nested class related to the constructor tests, use `class Constructor { ... }`
    ✅ If there is a naming conflict with the nested class name and a business class, the business class should be fully qualified in the test class.
  </do>
  <dont>
    ❌ DO NOT append "Tests" or "Test" suffix to the nested class names.
    ❌ DO NOT mix the order of class elements
    ❌ DO NOT use `@SpringBootTest`, `@SpringJUnitConfig` or other heavy frameworks for unit tests
      ⚠️ **Exception**: For `@Configuration` / `@AutoConfiguration` classes, use `ApplicationContextRunner` (lightweight, no server startup). See the Configuration Testing rule.
    ❌ DO NOT use `@DisplayName` on test classes or nested classes. Use descriptive class names instead.
  </dont>
  <example>
    🔔
    @ExtendWith(MockitoExtension.class)
    class UserControllerTest {

      private UserController controller;

      @Mock
      private CommandBus commandBus;

      @Captor
      private ArgumentCaptor<CreateUserCommand> createCommand;

      ...

      @BeforeEach
      void beforeEach() {
        controller = new UserController(commandBus, ...);
      }

      @Nested
      class CreateUser {
        // test methods
      }

      ...
  }
  </example>
  <counterexample>
    🔕
    @DisplayName("User Controller Tests")
    class UserControllerTest { ... }

    🔕
    @DisplayName("Create User")
    @Nested
    class CreateUser { ... }
  </counterexample>
  <violations>
    <violation severity="critical">Use of `@SpringBootTest` or `@SpringJUnitConfig`</violation>
    <violation severity="major">Wrong class element order</violation>
    <violation severity="major">Missing `@Nested` grouping or incorrectly named nested class</violation>
    <violation severity="minor">Use of `@DisplayName`</violation>
  </violations>
</rule>
```

### **Test Naming Conventions**

#### **Method Naming**

```xml
<rule category="naming" type="method" pattern="when_expect" severity="major">
  <instruction>Test methods must follow descriptive naming conventions</instruction>
  <do>
    ✅ Use descriptive names following the `when_{ACTION}_expect_{RESULT}` pattern
      - `ACTION` describes the scenario or condition being tested.
      - `RESULT` describes the expected outcome or behavior
    ✅ Use snake case style for method names
    ✅ Be consistent with the chosen pattern across the entire project
  </do>
  <dont>
    ❌ DO NOT include the word "test" in method names when using descriptive patterns
    ❌ DO NOT use `@DisplayName` on test methods. Use descriptive method names instead.
    ❌ DO NOT include the method being tested in the test method name when using nested classes. The nested class name already identifies the method.
  </dont>
  <example>
    🔔 when_user_present_expect_user_found
    🔔 when_user_not_present_expect_exception
  </example>
  <counterexample>
    🔕 test1, test2
    🔕 test_methodName_1, test_methodName_2
    🔕 whenUserPresent_expectUserFound
    🔕 test_find_user_when_user_present_expect_user_found
  </counterexample>
</rule>
```

### **Test Method Structure**

#### **AAA 3A Pattern (Arrange, Act, Assert)**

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
      ☑️ This section cannot be non-existent; at least one assertion or verification is required.
    ✅ Each section must be clearly separated by a single empty line
    ✅ Each section should contain all relevant code without empty lines within the section
  </do>
  <dont>
    ❌ DO NOT use comments to separate the three sections (`// Arrange`, `// Act`, `// Assert`)
    ❌ DO NOT leave empty lines within each section
  </dont>
  <example>
    🔔
    @Test
    void when_users_present_expect_ok() {
      final User user1 = UserMother.aValidUser();
      final User user2 = UserMother.otherValidUser();
      when(queryBus.ask(any())).thenReturn(List.of(user1, user2));

      final var response = controller.findUsers();

      assertThat(response).isNotNull();
      assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
    }
  </example>
  <counterexample>
    🔕
    @Test
    void when_users_present_expect_ok() {
      // Arrange
      final User user1 = UserMother.aValidUser();
      final User user2 = UserMother.otherValidUser();
      when(queryBus.ask(any())).thenReturn(List.of(user1, user2));

      // Act
      final var response = controller.findUsers();

      // Assert
      assertThat(response).isNotNull();
      assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
    }
  </counterexample>
  <violations>
    <violation severity="critical">Assert section missing entirely</violation>
    <violation severity="minor">AAA section comments used</violation>
    <violation severity="minor">Empty lines within a section</violation>
    <violation severity="minor">Sections not separated by a single blank line</violation>
  </violations>
</rule>
```

### **Test Design Patterns**

#### **Parameterized Tests**

```xml
<rule category="design" type="method" pattern="parameterized" severity="major">
  <instruction>Use Parameterized Tests for multiple input scenarios</instruction>
  <do>
    ✅ Similar tests should be grouped in a single Parameterized test
    ✅ Use `@ParameterizedTest` for tests that need to run with multiple input values
    ✅ Use appropriate source annotations like `@ValueSource`, `@CsvSource`, or `@MethodSource` to provide test data
    ✅ Use descriptive parameter names for better test output
  </do>
  <dont>
    ❌ DO NOT create separate test methods for each input scenario when parameterized tests can be used
    ❌ DO NOT create multiple identical test methods when parameterization is possible
  </dont>
  <example>
    🔔
    @ParameterizedTest
    @ValueSource(strings = {"", " ", "invalid"})
    void when_invalid_email_expect_exception(String email) {
      ThrowingCallable result = () -> Email.of(email);

      assertThatThrownBy(result).isInstanceOf(IllegalArgumentException.class);
    }
  </example>
  <counterexample>
    🔕
    @Test
    void when_empty_email_expect_exception() {
      Throwable thrown = catchThrowable(() -> Email.of(""));

      assertThat(thrown).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void when_blank_email_expect_exception() {
      Throwable thrown = catchThrowable(() -> Email.of(" "));

      assertThat(thrown).isInstanceOf(IllegalArgumentException.class);
    }

    ...
  </counterexample>
</rule>
```

#### **Configuration Testing**

```xml
<rule category="design" type="class" pattern="configuration-runner" severity="major">
  <instruction>Use ApplicationContextRunner to test @Configuration and @AutoConfiguration classes</instruction>
  <do>
    ✅ When the source class is annotated with `@Configuration` or `@AutoConfiguration`, use `ApplicationContextRunner` to test it
    ✅ Use `ApplicationContextRunner` (or `WebApplicationContextRunner` for web configs) from `org.springframework.boot.test.context.runner`
    ✅ For `@Configuration` classes: register using `.withUserConfiguration(MyConfig.class)`
    ✅ For `@AutoConfiguration` classes: register using `.withConfiguration(AutoConfigurations.of(MyConfig.class))`
    ✅ Use `.run(context -> { ... })` lambda to assert beans are loaded, beans are not null, types are correct, and properties are wired
    ✅ Test both positive scenarios (beans registered) and negative scenarios (beans missing when conditions not met)
    ✅ Use `.withPropertyValues("key=value")` to simulate property-based `@ConditionalOnProperty` scenarios
    ✅ Combine with AssertJ assertions inside the `.run()` lambda: `assertThat(context).hasSingleBean(MyBean.class)`
    ✅ If the pom.xml does not include `spring-boot-starter-test`, add it as a test dependency
  </do>
  <dont>
    ❌ DO NOT use `@SpringBootTest` or `@SpringJUnitConfig` to test configuration classes
    ❌ DO NOT start a full application context - `ApplicationContextRunner` is sufficient
    ❌ DO NOT skip testing `@Configuration` classes - a broken configuration can break the entire application at startup
    ❌ DO NOT rely only on coverage metrics for configuration classes - the build must fail if configuration is broken
  </dont>
  <example>
    🔔 @Configuration with unconditional bean - use withUserConfiguration:
    class MyConfigurationTest {

      private ApplicationContextRunner runner;

      @BeforeEach
      void beforeEach() {
        runner = new ApplicationContextRunner()
            .withUserConfiguration(MyConfiguration.class);
      }

      @Nested
      class CacheService {

        @Test
        void when_default_properties_expect_bean_registered() {
          runner.run(context -> {
            assertThat(context).hasSingleBean(CacheService.class);
            assertThat(context.getBean(CacheService.class)).isNotNull();
          });
        }
      }
    }
  </example>
  <example>
    🔔 @AutoConfiguration with conditional beans - use withConfiguration + AutoConfigurations.of:
    class MyAutoConfigurationTest {

      private ApplicationContextRunner runner;

      @BeforeEach
      void beforeEach() {
        runner = new ApplicationContextRunner()
            .withConfiguration(AutoConfigurations.of(MyAutoConfiguration.class));
      }

      @Nested
      class MetricsService {

        @Test
        void when_feature_enabled_expect_bean_registered() {
          runner.withPropertyValues("features.metrics.enabled=true")
              .run(context -> {
                assertThat(context).hasSingleBean(MetricsService.class);
                assertThat(context.getBean(MetricsService.class)).isNotNull();
              });
        }

        @Test
        void when_feature_disabled_expect_no_bean() {
          runner.withPropertyValues("features.metrics.enabled=false")
              .run(context -> {
                assertThat(context).doesNotHaveBean(MetricsService.class);
              });
        }
      }
    }
  </example>
  <counterexample>
    🔕
    @SpringBootTest
    class MyAutoConfigurationTest {
      @Autowired
      private MyService myService;

      @Test
      void testBeanLoaded() {
        assertThat(myService).isNotNull();
      }
    }
  </counterexample>
  <pom-settings>
    <dependencies>
      <!-- Spring Boot Test (for ApplicationContextRunner) -->
      <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-test</artifactId>
        <scope>test</scope>
      </dependency>
    </dependencies>
  </pom-settings>
</rule>
```

### **Test Assertions**

#### **AssertJ Usage**

```xml
<rule category="assertions" type="method" pattern="assertj">
  <instruction>Use AssertJ for assertions in test methods</instruction>
  <do>
    ✅ Use AssertJ as the primary assertion library for its fluent API and descriptive failure messages
    ✅ Chain assertions when possible: `assertThat(...).isNotNull().hasSize(...)`
    ✅ AssertJ assertions should be simplified to the corresponding dedicated assertion
    ✅ Use `ThrowingCallable result = () -> { ... };` combined with `assertThatThrownBy(result).isInstanceOf(XXXX.class).hasMessageContaining("...");` for exception testing
  </do>
  <dont>
    ❌ DO NOT use JUnit assertions when AssertJ provides better alternatives
    ❌ DO NOT use try-catch blocks for exception testing
  </dont>
  <example>
    🔔 assertThat(products).isNotNull().hasSize(1)
    🔔 assertThat(result).isZero();
    🔔 assertThat(list).isEmpty();
    🔔 ThrowingCallable result = () -> controller.getUserByName(username);
        assertThatThrownBy(result).isInstanceOf(UserNotFound.class).hasMessageContaining("User not found");
  </example>
  <counterexample>
    🔕 assertEquals(1, products.size());
    🔕 assertThat(result).isEqualTo(0);
    🔕 assertThat(list).hasSize(0)
    🔕 assertThatThrownBy(() -> controller.getUserByName(username)).isInstanceOf(NoSuchElementException.class);
  </counterexample>
  <violations>
    <violation severity="critical">No assertions</violation>
    <violation severity="critical">JUnit assertions instead of AssertJ</violation>
    <violation severity="major">try-catch used for exception testing</violation>
    <violation severity="major">Inline lambda in `assertThatThrownBy` instead of `ThrowingCallable` variable</violation>
    <violation severity="major">Non-simplified assertion (e.g., `isEqualTo(0)` instead of `isZero()`)</violation>
  </violations>
</rule>
```

### **Test Data Management**

#### **Date and Time**

```xml
<rule category="data" type="method" pattern="date-time" severity="critical">
  <instruction>Manage date and time values in tests effectively</instruction>
  <do>
    ✅ Use fixed values for dates and times to ensure test repeatability
    ✅ Use `Clock.fixed()` for time-dependent logic testing
    ✅ Be mindful of time zones; use UTC when possible
  </do>
  <dont>
    ❌ DO NOT use `now()` values that can change between test runs
  </dont>
  <example>
    🔔 var instant = Instant.parse("2025-10-22T18:45:00Z");
    🔔 var instant = Clock.fixed(Instant.parse("2025-10-22T18:45:00Z"), ZoneId.of("Europe/London")).instant();
  </example>
  <counterexample>
    🔕 var instant = Instant.now();
  </counterexample>
</rule>
```

#### **Asynchronous and Time-Dependent Testing**

```xml
<rule category="data" type="method" pattern="awaitility" severity="major">
  <instruction>Use Awaitility for testing asynchronous or time-dependent behavior</instruction>
  <do>
    ✅ Use Awaitility library instead of `Thread.sleep()` for waiting on async conditions
    ✅ Use `await().atMost(...)` with explicit timeout and `.untilAsserted()` or `.until()`
    ✅ Combine with AssertJ assertions inside `.untilAsserted()`
    ✅ If the pom.xml does not include Awaitility, add it as a test dependency using a variable for the version (e.g., `${awaitility.version}`)
  </do>
  <dont>
    ❌ DO NOT use `Thread.sleep()` to wait for asynchronous operations
    ❌ DO NOT use manual polling loops with `while` or `for` to wait for conditions
    ❌ DO NOT use unbounded waits - always specify `atMost()`
    ❌ DO NOT add the awaitility dependency without using a version variable in the pom.xml
  </dont>
  <example>
    🔔 await().atMost(Duration.ofSeconds(5)).untilAsserted(() ->
          assertThat(service.getStatus()).isEqualTo(Status.COMPLETED));
    🔔 await().atMost(Duration.ofSeconds(3)).until(() -> repository.findById(id).isPresent());
  </example>
  <counterexample>
    🔕 Thread.sleep(5000);
       assertThat(service.getStatus()).isEqualTo(Status.COMPLETED);
    🔕 while (!repository.findById(id).isPresent()) { Thread.sleep(100); }
  </counterexample>
  <pom-settings>
    <properties>
      <!-- Awaitility -->
      <awaitility.version>4.2.0</awaitility.version>
    </properties>
    ...
    <dependencies>
      <!-- Awaitility -->
      <dependency>
        <groupId>org.awaitility</groupId>
        <artifactId>awaitility</artifactId>
        <version>${awaitility.version}</version>
        <scope>test</scope>
      </dependency>
    </dependencies>
  </pom-settings>
</rule>
```

#### **Test Data Creation**

```xml
<rule category="data" type="method" pattern="object-mother" severity="major">
  <instruction>Use Object Mother pattern for test data creation</instruction>
  <do>
    ✅ Use Object Mother pattern for test data creation
    ✅ Create reusable test data mothers for common entities
    ✅ When test data is only relevant to a specific test method, consider creating it directly within that method
    ✅ When mothers are located in different modules, they must be shared using maven jar plugin with goal: `test-jar` and includes `**/*Mother.*` and `**/*Mother$*.*`
    ✅ When mothers are located in different modules, they must be included as dependencies with classifier `tests` and scope `test`
  </do>
  <dont>
    ❌ DO NOT duplicate test data creation across multiple tests
    ❌ DO NOT create mothers in a separate class when they are only used in a single test class
  </dont>
  <example>
    🔔 final User user = UserMother.aValidUser();
  </example>
  <counterexample>
    🔕 User user = new User("John", "Doe", "john.doe@example.com");
  </counterexample>
  <pom-settings>
    <build>
      <plugins>
        <plugin>
          <groupId>org.apache.maven.plugins</groupId>
          <artifactId>maven-jar-plugin</artifactId>
          <executions>
            <execution>
              <goals>
                <goal>test-jar</goal>
              </goals>
              <configuration>
                <includes>
                  <include>**/*Mother.*</include>
                  <include>**/*Mother$*.*</include>
                </includes>
              </configuration>
            </execution>
          </executions>
        </plugin>
      </plugins>
    </build>
    <dependencies>
      <dependency>
        <groupId>com.inditex.artifact</groupId>
        <artifactId>users-domain</artifactId>
        <classifier>tests</classifier>
        <scope>test</scope>
      </dependency>
    </dependencies>
  </pom-settings>
</rule>
```

#### **Instancio Deterministic Seeds**

```xml
<rule category="data" type="method" pattern="instancio" severity="critical">
  <instruction>Use Instancio with deterministic seeds for test data generation</instruction>
  <do>
    ✅ Use Instancio with `Instancio.of(Type.class)` and `withSeed(long)` to generate test objects deterministically
    ✅ Use `set(field(...), value)` to pin specific field values that are meaningful to the test scenario
    ✅ Use `generate(field(...), gen -> ...)` to constrain generated values (ranges, formats, etc.)
    ✅ Define the seed as a `private static final long SEED` constant for readability
    ✅ If the pom.xml does not include Instancio, add it as a test dependency using a variable for the version (e.g., `${instancio.version}`)
  </do>
  <dont>
    ❌ DO NOT use Instancio without `withSeed()` - tests must be deterministic and repeatable
    ❌ DO NOT use the `Instancio.create(Type.class)` shorthand - it does not accept a seed
    ❌ DO NOT add the instancio dependency without using a version variable in the pom.xml
  </dont>
  <example>
    🔔
    private static final long SEED = 1234L;

    @Test
    void when_valid_product_expect_saved() {
      final Product product = Instancio.of(Product.class)
          .set(field(Product::getName), "Test Product")
          .generate(field(Product::getPrice), gen -> gen.doubles().range(1.0, 1000.0)).withSeed(SEED)
          .create();

      final Product result = service.create(product);

      assertThat(result).isEqualTo(product);
    }
  </example>
  <counterexample>
    🔕 Without seed (non-deterministic):
    final Product product = Instancio.create(Product.class);

    🔕 Using of() without seed:
    final Product product = Instancio.of(Product.class)
        .set(field(Product::getName), "Test Product")
        .create();
  </counterexample>
  <pom-settings>
    <properties>
      <!-- Instancio -->
      <instancio.version>5.5.1</instancio.version>
    </properties>
    <dependencies>
      <!-- Instancio -->
      <dependency>
        <groupId>org.instancio</groupId>
        <artifactId>instancio-junit</artifactId>
        <version>${instancio.version}</version>
        <scope>test</scope>
      </dependency>
    </dependencies>
  </pom-settings>
</rule>
```

### **Mocking and Verification**

#### **Mock Definition**

```xml
<rule category="mocking" type="class" pattern="definition">
  <instruction>Use Mockito for mocking and verification</instruction>
  <do>
    ✅ Use Mockito as the mocking framework
    ✅ Use `@ExtendWith(MockitoExtension.class)` when the test class uses any Mockito annotation (`@Mock`, `@Spy`, `@Captor`, or `@InjectMocks`)
    ✅ Use static imports for Mockito methods: `import static org.mockito.Mockito.*`, `import static org.mockito.ArgumentMatchers.*`
    ✅ Use `@Mock` annotation for mock fields common to multiple tests
    ✅ Use `mock(Type.class)` for mocks specific to a single test
    ✅ **MANDATORY**: Always instantiate the class under test by constructor in a `@BeforeEach` method and pass mocks as parameters, unless the class under test cannot be instantiated by constructor (e.g., no public constructor, or constructor requires parameters that cannot be mocked)
    ✅ **Alternative**: Use `@InjectMocks` only when constructor injection is not available
  </do>
  <dont>
    ❌ DO NOT instantiate the class under test inside individual test methods, always provide a `@BeforeEach` setup, when constructor injection is available
    ❌ DO NOT use `@InjectMocks` when constructor injection is possible
    ❌ DO NOT use `@ExtendWith(MockitoExtension.class)` when no Mockito annotations are present
  </dont>
  <example>
    @ExtendWith(MockitoExtension.class)
    class UserServiceTest {

      private UserService userService;

      @Mock
      private UserRepository userRepository;

      @BeforeEach
      void beforeEach() {
        userService = new UserService(userRepository);
      }

      // nested test classes and test methods

    }
  </example>
  <example>
    @Test
    void when_new_person_expect_created() {
      Person person = mock(Person.class);
      when(person.getName()).thenReturn("John Doe");

      Person createdPerson = service.createPerson(person);

      assertThat(createdPerson.getName()).isEqualTo("John Doe");
    }
  </example>
  <counterexample>
    @ExtendWith(MockitoExtension.class)
    class UserServiceTest {

      @InjectMocks
      private UserService userService;

      @Mock
      private UserRepository userRepository;

      // nested test classes and test methods
    }
  </counterexample>
  <violations>
    <violation severity="major">`@InjectMocks` used when constructor injection is available</violation>
    <violation severity="minor">`@ExtendWith(MockitoExtension.class)` present but no Mockito annotations used</violation>
  </violations>
</rule>
```

#### **Mock Stubbing**

```xml
<rule category="mocking" type="method" pattern="stubbing">
  <instruction>Use Mockito for method stubbing</instruction>
  <do>
    ✅ Use `when()` to stub method behaviors:
      - `when(mock.method(args)).then<behavior>(<value/exception>)`
      - `<behavior>` can be `Return`, `Throw`, or `CallRealMethod`
    ✅ Use `when().thenReturn()` for standard stubbing
    ✅ Use `when().thenThrow()` for exception scenarios
    ✅ Use `when().thenCallRealMethod()` sparingly for specific real method calls
  </do>
  <dont>
    ❌ DO NOT over-stub methods that aren't relevant to the test
  </dont>
  <example>
    🔔 when(userRepository.findById(userId)).thenReturn(Optional.of(user));
    🔔 when(userRepository.save(user)).thenThrow(new UserAlreadyExists());
  </example>
  <counterexample>
    🔕 doReturn(Optional.of(user)).when(userRepository).findById(userId);
    🔕 doThrow(new UserAlreadyExists()).when(userRepository).save(user);
  </counterexample>
  <violations>
    <violation severity="major">Irrelevant methods stubbed (over-stubbing)</violation>
    <violation severity="minor">`doReturn().when()` used instead of `when().thenReturn()`</violation>
  </violations>
</rule>
```

#### **Mock Verification**

```xml
<rule category="mocking" type="method" pattern="verification" severity="major">
  <instruction>Use Mockito for method verification</instruction>
  <do>
    ✅ Use `verify()` to check method invocations:
      - `verify(mock[, mode]).method(args)`
    ✅ Modes must be used in all verifications (exception: when using ArgumentCaptor for argument capture)
    ✅ Be explicit about expected call counts using valid verification modes:
      - `times(n)`: exact number of invocations
      - `never()`: alias for times(0)
      - `atLeast(n)`: at least n invocations
      - `atLeastOnce()`: at least one invocation
      - `atMost(n)`: at most n invocations
      - `atMostOnce()`: at most one invocation
      - `calls(n)`: non-greedy verification in order
      - `only()`: the only method invoked on the mock
  </do>
  <dont>
    ❌ DO NOT use bare `verify(mock).method()` without an explicit verification mode unless using ArgumentCaptor for argument capture
    ❌ DO NOT verify interactions that aren't critical to the test
  </dont>
  <example>
    🔔 verify(userRepository, times(1)).findById(userId);
    🔔 verify(userRepository, never()).save(any());
    🔔 verify(userRepository).save(captor.capture());
    🔔 verify(auditService, atLeastOnce()).log(any());
    🔔 verify(cache, only()).get(key);
  </example>
  <counterexample>
    🔕 verify(userRepository).findById(userId);
    🔕 verify(userRepository).save(any());
  </counterexample>
</rule>
```

#### **Mock Argument Capturing**

```xml
<rule category="mocking" type="method" pattern="argument-capturing" severity="major">
  <instruction>Use ArgumentCaptor for capturing method arguments</instruction>
  <do>
    ✅ Use `@Captor ArgumentCaptor<Type>` for capturing method arguments common to multiple tests
    ✅ Use `ArgumentCaptor<Type> captor = ArgumentCaptor.forClass(Type.class)` for capturing method arguments specific to a single test
    ✅ Verify captured arguments with AssertJ assertions
  </do>
  <dont>
    ❌ DO NOT capture arguments unless verification is necessary
  </dont>
  <example>
    🔔 @Captor
       private ArgumentCaptor<User> userCaptor;
    🔔 verify(userRepository).save(userCaptor.capture());
       assertThat(userCaptor.getValue().getName()).isEqualTo("John Doe");
  </example>
</rule>
```

#### **Mock Spying**

```xml
<rule category="mocking" type="method" pattern="spying" severity="major">
  <instruction>Use Mockito Spies to track interactions with real objects</instruction>
  <do>
    ✅ Use `@Spy` annotation for spy fields common to multiple tests
    ✅ Use `spy(instance)` for spies specific to a single test
    ✅ Use `doReturn().when(spy)` instead of `when(spy).thenReturn()` to avoid calling real methods
    ✅ Prefer mocks over spies when full control is needed
  </do>
  <dont>
    ❌ DO NOT use `when(spy.method()).thenReturn()`: it calls the real method during stubbing
    ❌ DO NOT overuse spies; use mocks when possible
  </dont>
</rule>
```

#### **Mock Static Methods**

```xml
<rule category="mocking" type="method" pattern="static-mocking" severity="major">
  <instruction>Use Mockito for static method mocking</instruction>
  <do>
    ✅ Use `mockStatic()` from Mockito for mocking static methods:
      - `try (MockedStatic<Type> mock = mockStatic(Type.class)) { ... }`
    ✅ Limit the scope of static mocking to the test method using try-with-resources
    ✅ Keep static mocking scope as narrow as possible
  </do>
  <dont>
    ❌ DO NOT leave static mocks active beyond the test scope
  </dont>
  <example>
    🔔
    try (final MockedStatic<Type> mock = mockStatic(Type.class)) {
      mock.when(Type::staticMethod).thenReturn(...);
      // test logic here
   }
  </example>
</rule>
```

### **Code Formatting**

```xml
<rule category="formatting" type="class" severity="major">
  <instruction>Code must follow Amiga Java Format conventions</instruction>
  <do>
    ✅ Code must follow Amiga Java Format conventions
    ✅ Use IDE Amiga Java Format extension for on-the-fly formatting (if available)
    ✅ Use Maven Amiga Java Format plugin to format code before committing
  </do>
  <dont>
    ❌ DO NOT commit code that does not adhere to formatting rules
  </dont>
</rule>
```

### **Code Coverage and Quality**

#### **Quality**

```xml
<rule category="quality" type="tests" severity="critical">
  <instruction>Code must meet quality standards</instruction>
  <do>
    ✅ Ensure all tests pass successfully
    ✅ Ensure all code follows the code format conventions
  </do>
  <dont>
    ❌ DO NOT ignore failing tests
    ❌ DO NOT ignore code format violations
  </dont>
</rule>
```

#### **Code Coverage**

```xml
<rule category="quality" type="coverage" severity="critical">
  <instruction>Code must meet coverage thresholds</instruction>
  <do>
    ✅ Ensure each test class covers at least 80% of the code it tests
    ✅ Ensure each test class covers at least 80% of the branches in the code it tests
    ✅ Ensure each test class achieves at least 80% mutation coverage in the code it tests
    ✅ Use JaCoCo for code coverage measurement
    ✅ Use PIT for mutation testing
  </do>
  <dont>
    ❌ DO NOT ignore line coverage below 80%
    ❌ DO NOT ignore branch coverage below 80%
    ❌ DO NOT ignore mutation coverage below 80%
  </dont>
</rule>
```

#### **Mutation Testing Configuration**

```xml
<rule category="quality" type="mutation-config" pattern="pitest-setup" severity="major">
  <instruction>Ensure PIT (pitest-maven) is configured in pom.xml before running mutation tests</instruction>
  <do>
    ✅ Before running mutation tests (Step 8), read the project pom.xml and check for pitest-maven plugin configuration
    ✅ If pitest-maven is not configured, notify the user and show the required pom.xml changes
    ✅ Always ask the user for confirmation before modifying pom.xml - even in automatic mode
    ✅ Add pitest properties, the pitest-maven plugin with pitest-junit5-plugin dependency, and the recommended configuration
    ✅ Set `failWhenNoMutations` to `false` to avoid build failures in modules without tests
    ✅ Use version variables for pitest.version and pitest-junit5-plugin.version
  </do>
  <dont>
    ❌ DO NOT run mutation tests without verifying pitest-maven is configured
    ❌ DO NOT modify pom.xml without user confirmation
    ❌ DO NOT hardcode pitest versions - always use properties
  </dont>
  <pom-settings>
    <properties>
      <!-- Pitest -->
      <pitest.version>1.23.0</pitest.version>
      <pitest-junit5-plugin.version>1.2.3</pitest-junit5-plugin.version>
      <pitest-skip>false</pitest-skip>
    </properties>
    <build>
      <pluginManagement>
        <plugins>
          <!-- Pitest -->
          <plugin>
            <groupId>org.pitest</groupId>
            <artifactId>pitest-maven</artifactId>
            <version>${pitest.version}</version>
            <dependencies>
              <!-- !! needed if using junit5 !! -->
              <dependency>
                <groupId>org.pitest</groupId>
                <artifactId>pitest-junit5-plugin</artifactId>
                <version>${pitest-junit5-plugin.version}</version>
              </dependency>
            </dependencies>
            <configuration>
              <!-- The number of threads to use when mutation testing. By default a single thread will be used. -->
              <threads>4</threads>
              <timeoutFactor>3.0</timeoutFactor>
              <timeoutConstant>60000</timeoutConstant>
              <outputFormats>
                <outputFormat>XML</outputFormat>
                <outputFormat>HTML</outputFormat>
                <!-- OPTIONAL -->
                <outputFormat>CSV</outputFormat>
                <!-- OPTIONAL -->
              </outputFormats>
              <exportLineCoverage>true</exportLineCoverage>
              <failWhenNoMutations>false</failWhenNoMutations>
              <timestampedReports>false</timestampedReports>
              <excludedTestClasses>
                <param>com.inditex.**.*IT</param>
              </excludedTestClasses>
              <targetClasses>
                <param>com.inditex.**.*</param>
              </targetClasses>
              <excludedClasses>
                <!-- Aligned with Sonar and Amiga Configuration -->
                <param>**.*DTO</param>
                <param>**.*DTO$*</param>
                <!-- needed if inner class -->
                <param>**/*dto</param>
                <param>**/*Dto</param>
                <param>**/*VO</param>
                <param>**/*vo</param>
                <param>**/*Vo</param>
                <param>**/com/inditex/**/model/entity/*</param>
                <param>**/com/inditex/**/model/entity/id/*</param>
                <param>**/com/inditex/**/config/*Configuration.java</param>
              </excludedClasses>
              <verbose>false</verbose>
              <!-- Flag to exclude mutation in module with no tests  -->
              <skip>${pitest-skip}</skip>
            </configuration>
          </plugin>
        </plugins>
      </pluginManagement>
    </build>
  </pom-settings>
</rule>
```
