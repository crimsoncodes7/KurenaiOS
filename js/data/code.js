/* Kurenai OS — data/code.js
   The Code curriculum (roadmap 5.3, docs/code-plan.md §3): AUTHORED, not
   generated (invariant 24's authored clause). Two shapes:

   KOS_DATA.code   the spine every Study surface already reads — sections
                   are the core units and Bridge B, leaves are lessons. A
                   leaf's `content` is the lesson's one-line aim (what the
                   spine, search and the topic picker show).
   KOS_CODE        what only Code needs: the stages and capstones, the
                   strands of each unit, where it runs, the deepening
                   modules and the tracks, and the registries that the
                   lesson files (js/data/content/code-u*.js) fill in —
                   CONCEPTS, TASKS, CARDS and the error decoder.

   Nothing here is written at runtime. The order is a recommendation:
   nothing is locked (invariant 2); later units read "Recommended later".
   Lesson content arrives one unit at a time; a lesson without it says so. */
(function () {
  "use strict";
  window.KOS_DATA = window.KOS_DATA || {};

  /* [ref, title, aim] per lesson; units carry stage, strands and where
     they run ("app" in-app runner, "sandbox" the full .NET runtime,
     "rider" JetBrains Rider) */
  var UNITS = [
    { ref: "U1", title: "Values, types and variables", stage: 1, strands: ["L"], where: "app", lessons: [
      ["1.1", "Your first program", "Write, run and read a complete C# program: statements, Console.WriteLine and what happens between pressing Run and seeing output."],
      ["1.2", "Values and types", "Tell int, double, bool, char and string apart, write their literals, and predict which type an expression has."],
      ["1.3", "Variables, assignment and const", "Declare, assign and update variables, use var and const, and name things so the code reads itself."],
      ["1.4", "Arithmetic and operators", "Use + - * / % with integer and real division, precedence, compound assignment and ++/--."],
      ["1.5", "Strings and interpolation", "Build text with concatenation and $\"…\" interpolation, escape characters, and format numbers inside a string."],
      ["1.6", "Reading input and converting types", "Read a line with Console.ReadLine, parse it into a number, and convert between types with casts and Convert."],
      ["1.7", "Limits: overflow, precision and decimal", "Know where int overflows, why 0.1 + 0.2 is not 0.3 in a double, and when money needs decimal."],
      ["1.8", "Practise: a receipt calculator", "Combine input, arithmetic, conversion and formatting into one small, complete program."]
    ] },
    { ref: "U2", title: "Decisions and loops", stage: 1, strands: ["L", "S"], where: "app", lessons: [
      ["2.1", "Booleans and comparison", "Write comparisons that produce bool values and read them as questions the program asks."],
      ["2.2", "if, else if and else", "Choose between paths with if, chain conditions, and avoid unreachable branches."],
      ["2.3", "Logical operators", "Combine conditions with &&, || and !, and use short-circuiting on purpose."],
      ["2.4", "switch statements and expressions", "Pick one case from many with switch, and return a value with a switch expression."],
      ["2.5", "while and do…while", "Repeat while a condition holds, and make sure the loop always moves towards its end."],
      ["2.6", "for and foreach", "Count with for, walk every item with foreach, and choose between them."],
      ["2.7", "break, continue and nested loops", "Leave or skip an iteration deliberately, and reason about a loop inside a loop."],
      ["2.8", "The ternary operator and guards", "Write small decisions as expressions with ?:, give empty input a default, and keep the main path unindented."],
      ["2.9", "Practise: a number-guessing game", "Combine input, decisions and a loop into a small interactive program."]
    ] },
    { ref: "U3", title: "Methods and scope", stage: 1, strands: ["L", "E"], where: "app", lessons: [
      ["3.1", "Why methods", "Name a piece of behaviour, call it from several places, and read a program as a set of steps."],
      ["3.2", "Parameters and return values", "Pass values in, return one out, and tell void methods from methods that compute."],
      ["3.3", "Scope and lifetime", "Know where a variable can be used and how long it lives, and why a name declared in a block disappears."],
      ["3.4", "Overloads, optional and named arguments", "Offer one name with several signatures, and give parameters sensible defaults."],
      ["3.5", "out and ref", "Return more than one value with out, and change a caller's variable with ref when you mean to."],
      ["3.6", "Guard clauses and validation", "Reject bad input at the top of a method so the rest can trust it."],
      ["3.7", "Recursion: a first look", "Solve a problem in terms of a smaller copy of itself, with a base case that always ends it."],
      ["3.8", "Practise: decomposing a problem", "Break a task into methods before writing any of them, then build it one tested piece at a time."]
    ] },
    { ref: "U4", title: "Collections: arrays, List, Dictionary", stage: 2, strands: ["L", "S"], where: "app", lessons: [
      ["4.1", "Arrays", "Store a fixed number of values, index them from 0, and walk them safely."],
      ["4.2", "List<T>", "Grow and shrink a list, insert and remove, and know what Count means."],
      ["4.3", "Counting with Dictionary", "Look values up by key, count things, and read a key that might be missing without throwing."],
      ["4.4", "HashSet and uniqueness", "Keep each item once and ask \"have I seen it?\" in one step."],
      ["4.5", "Queues and stacks", "Process items first-in first-out or last-in first-out."],
      ["4.6", "Multi-dimensional arrays", "Model grids with [,], go to three dimensions with [,,], use jagged arrays, and loop over every dimension."],
      ["4.7", "Tuples and deconstruction", "Return and pass small groups of values without a class."],
      ["4.8", "Sorting and searching a collection", "Sort with a key, search for an item, and know what each costs."],
      ["4.9", "Choosing a collection", "Pick the collection from how the data will be used."],
      ["4.10", "Collections and methods", "Pass collections to methods and know when a change is seen by the caller."],
      ["4.11", "Practise: an inventory", "Keep stock levels in collections and report on them."]
    ] },
    { ref: "U5", title: "Text: strings, parsing, formatting", stage: 2, strands: ["L"], where: "app", lessons: [
      ["5.1", "Strings are immutable", "Know that every string operation makes a new string, and what that costs."],
      ["5.2", "Split and Join", "Break text into parts and put parts back together."],
      ["5.3", "Formatting numbers", "Format numbers, money and percentages with format strings."],
      ["5.4", "Parsing safely with TryParse", "Turn text that may be wrong or blank into a number without crashing."],
      ["5.5", "StringBuilder", "Build long text efficiently in a loop."],
      ["5.6", "Culture, case and comparison", "Compare text correctly whatever the case or the machine's culture."],
      ["5.7", "Characters and Unicode", "Work with char values, char methods and text beyond plain English."],
      ["5.8", "Regular expressions: a first look", "Match and extract simple patterns from text."],
      ["5.9", "Dates, times and durations", "Work with DateTime and TimeSpan: build, compare and do arithmetic on dates, and format and parse them."]
    ] },
    { ref: "U6", title: "Files, exceptions and debugging", stage: 2, strands: ["L", "E"], where: "app", lessons: [
      ["6.1", "Exceptions: when it goes wrong", "Read what an exception is, where it came from and what stopped."],
      ["6.2", "Reading a file line by line", "Read text files and process them a line at a time."],
      ["6.3", "Writing files", "Write and append text safely."],
      ["6.4", "try, catch and finally", "Handle the exceptions you can recover from and let the rest through."],
      ["6.5", "Throwing your own exceptions", "Signal a broken rule with the right exception type and message."],
      ["6.6", "Validating input", "Decide what to do with bad data before it spreads."],
      ["6.7", "A debugging method", "Find a bug by forming and testing hypotheses rather than guessing."],
      ["6.8", "Reading stack traces and errors", "Follow a stack trace back to the line that caused it."],
      ["6.9", "Practise: a log analyser", "Read a log file, survive its bad lines and report on it."],
      ["6.10", "Binary files: raw bytes", "Work with bytes, write and read them with File.WriteAllBytes, BinaryWriter and BinaryReader, and see text become bytes through an encoding."]
    ] },
    { ref: "B", title: "Your real toolkit", stage: "B", strands: ["E"], where: "rider", lessons: [
      ["B.1", "Installing .NET and Rider", "Install the .NET SDK and JetBrains Rider and run a first console project."],
      ["B.2", "The dotnet command line", "Create, build, run and test projects from the terminal."],
      ["B.3", "Solutions, projects and NuGet", "Organise code into projects in a solution and add packages."],
      ["B.4", "The Rider debugger", "Step through code, watch values and stop where it matters."],
      ["B.5", "Git basics", "Commit, branch and read history on your own machine."],
      ["B.6", "GitHub and remote repositories", "Push to and pull from a private repository."],
      ["B.7", "Reading documentation", "Find answers in Microsoft Learn and API references quickly."],
      ["B.8", "The Kurenai validation workflow", "Export a project, build it in Rider, validate it and bring the report back."]
    ] },
    { ref: "U7", title: "Classes and objects", stage: 3, strands: ["L"], where: "sandbox", lessons: [
      ["7.1", "Why classes", "Group data with the behaviour that belongs to it."],
      ["7.2", "Fields, constructors and methods", "Write a class that starts valid and stays valid."],
      ["7.3", "Properties and encapsulation", "Expose what callers need and hide how it is stored."],
      ["7.4", "Static members", "Tell what belongs to the type from what belongs to each object."],
      ["7.5", "Namespaces and files", "Organise classes into files and namespaces."],
      ["7.6", "References and equality", "Know when two variables point at one object, and what == compares."],
      ["7.7", "Nullable reference types: why", "Understand the billion-dollar mistake and how flow analysis helps."],
      ["7.8", "Nullable in practice: ?, ! and ??", "Use nullable annotations and warnings as a design tool, and read input correctly now Console.ReadLine says it can return null."],
      ["7.9", "Enums and flags", "Name a fixed set of options, and combine several with [Flags]."],
      ["7.10", "Practise: a bank account", "Model an account that cannot reach an invalid state."]
    ] },
    { ref: "U8", title: "Interfaces and inheritance", stage: 3, strands: ["L", "E"], where: "sandbox", lessons: [
      ["8.1", "Inheritance", "Share behaviour through a base class."],
      ["8.2", "virtual and override", "Let a derived class change what a method does."],
      ["8.3", "Abstract classes", "Define a template that cannot be created on its own."],
      ["8.4", "Interfaces", "Describe what something can do without saying how, and implement IComparable so your type sorts."],
      ["8.5", "Interface or abstract class?", "Choose between an interface and an abstract class, and know what each can hold."],
      ["8.6", "Polymorphism", "Treat different types the same way through a shared contract."],
      ["8.7", "Records", "Model data with value equality and immutability."],
      ["8.8", "Value and reference types: the stack and the heap", "Know where a value lives, when it is copied and when it is shared, and what the garbage collector does."],
      ["8.9", "Operator overloading: a vector type", "Write a Vector struct with +, - and scalar *, its length and the dot product."],
      ["8.10", "Pattern matching", "Ask what shape a value has and take it apart in one step."],
      ["8.11", "Has-a: aggregation and composition", "Tell a part that lives and dies with its whole from one that is only borrowed, and draw both."],
      ["8.12", "Composition over inheritance", "Build behaviour from parts instead of deep hierarchies."],
      ["8.13", "Practise: a shapes library", "Design a small library around an interface."]
    ] },
    { ref: "U9", title: "LINQ and generics", stage: 3, strands: ["L", "S"], where: "sandbox", lessons: [
      ["9.1", "Generic types", "Write one type that works for many element types."],
      ["9.2", "Generic methods and constraints", "Write methods over T and say what T must support."],
      ["9.3", "Delegates, Func and Action", "Pass behaviour around as a value."],
      ["9.4", "Lambdas", "Write small functions inline."],
      ["9.5", "Higher-order functions: map, filter and fold", "Pass functions to functions, return them, and reduce a list to one value."],
      ["9.6", "Extension methods", "Add a method to a type you do not own, the way LINQ does."],
      ["9.7", "Events", "Let one object announce changes to others."],
      ["9.8", "LINQ: Where, Select and OrderBy", "Filter, project and sort sequences."],
      ["9.9", "LINQ: GroupBy, ToDictionary and aggregates", "Group and summarise data."],
      ["9.10", "Deferred execution", "Know when a query actually runs."],
      ["9.11", "IEnumerable and yield", "Produce sequences lazily."],
      ["9.12", "Practise: a report generator", "Turn raw records into a report with LINQ."]
    ] },
    { ref: "U10", title: "Testing and design", stage: 4, strands: ["E"], where: "rider", lessons: [
      ["10.1", "Why test", "Use tests as a safety net and as a specification."],
      ["10.2", "xUnit: Fact and Theory", "Write and run unit tests."],
      ["10.3", "Arrange, act, assert", "Structure a test so it says one thing clearly."],
      ["10.4", "Test-driven development", "Let a failing test lead each small step."],
      ["10.5", "Test doubles", "Replace slow or unpredictable parts in a test."],
      ["10.6", "Refactoring safely", "Change structure without changing behaviour."],
      ["10.7", "Naming and clean code", "Write code that explains itself."],
      ["10.8", "SOLID: single responsibility and open/closed", "Give each part one reason to change."],
      ["10.9", "SOLID: the rest", "Substitution, interface segregation and dependency inversion."],
      ["10.10", "Practise: test a legacy module", "Pin down old code with tests, then improve it."]
    ] },
    { ref: "U11", title: "Async, events and I/O", stage: 4, strands: ["L", "S"], where: "sandbox", lessons: [
      ["11.1", "Streams and files in depth", "Read and write data through streams."],
      ["11.2", "JSON serialisation", "Save and load objects as JSON, and choose between JSON, text and binary files."],
      ["11.3", "Configuration", "Read settings without hard-coding them."],
      ["11.4", "Why async", "Know what waiting costs and why a thread should not block."],
      ["11.5", "async and await", "Write asynchronous methods that read like ordinary ones."],
      ["11.6", "Tasks and Task.WhenAll", "Run independent work at the same time."],
      ["11.7", "Cancellation", "Stop long work cleanly when asked."],
      ["11.8", "Async pitfalls", "Avoid deadlocks, async void and fire-and-forget bugs."],
      ["11.9", "Practise: an async downloader", "Fetch several resources concurrently from a fake server."]
    ] },
    { ref: "U12", title: "Data structures and algorithms", stage: 4, strands: ["S"], where: "sandbox", lessons: [
      ["12.1", "Complexity and Big O", "Estimate how running time and memory grow with input size, and read O(1), O(log n), O(n), O(n log n) and O(n²)."],
      ["12.2", "Bits and bitwise operators", "Use &, |, ^, ~, << and >> on integers: masks, flags, swapping with XOR and testing a bit."],
      ["12.3", "Linear and binary search", "Search unsorted and sorted data, and compare the cost."],
      ["12.4", "Simple sorts", "Write bubble and insertion sort and trace them."],
      ["12.5", "Merge sort and quicksort", "Divide and conquer, and why it is faster."],
      ["12.6", "Recursion in depth: stack frames", "Trace each call's stack frame, and turn recursion into iteration."],
      ["12.7", "A linked list", "Build a list from nodes and references: insert, delete and walk it."],
      ["12.8", "Stacks and queues from scratch", "Implement LIFO and FIFO on an array (a circular queue) and on nodes."],
      ["12.9", "Reverse Polish notation", "Evaluate postfix expressions with a stack, and turn infix into postfix."],
      ["12.10", "Hash tables from scratch", "Build a dictionary with a hashing function, and handle collisions by chaining and by open addressing."],
      ["12.11", "Binary search trees", "Insert, search and walk a tree in pre-, in- and post-order."],
      ["12.12", "Graphs and traversal", "Represent a graph as an adjacency matrix and as adjacency lists, and explore it breadth- and depth-first."],
      ["12.13", "Shortest paths: Dijkstra and A*", "Find the cheapest route with Dijkstra's algorithm and a priority queue, then guide it with an A* heuristic."],
      ["12.14", "Practise: a route planner", "Find shortest routes on a small map."]
    ] }
  ];
  /* the tracks' parts (docs/code-plan.md §3.3): each part is a section of
     the spine like a unit, marked with its track, and released whole; the
     core surfaces (the desk's units, the stage path, the lesson counts)
     read the core only (KOS.code.coreUnits / coreLessons) */
  var TRACK_PARTS = [
    { ref: "T1A", track: "T1", title: "Databases", strands: ["S", "E"], where: "sql", db: "cafe",
      project: { title: "The Case of the Missing Mug", about: "Five clues, one query each, in the café's records.", tasks: ["T1.8-mug1", "T1.8-mug2", "T1.8-mug3", "T1.8-mug4", "T1.8-mug5"] }, lessons: [
      ["T1.1", "Tables, rows and keys", "Read a database as tables of rows, name the primary and foreign keys, and see why a database beats a CSV file."],
      ["T1.2", "Reading: SELECT, WHERE, ORDER BY, LIMIT", "Ask a table for the columns and rows you want, filtered, sorted and cut to size."],
      ["T1.3", "Expressions, NULL and three-valued logic", "Compute new columns, use SQL's functions, and handle NULL — the value that is neither true nor false."],
      ["T1.4", "Aggregates: GROUP BY and HAVING", "Count, total and average whole tables, then one group at a time, and filter the groups."],
      ["T1.5", "Joins: inner, left, self and many-to-many", "Combine tables through their keys, keep the rows that have no partner, and read a link table."],
      ["T1.6", "Subqueries, sets, CTEs and windows", "Use a query inside a query, combine results with UNION, name steps with WITH, and rank rows with window functions."],
      ["T1.7", "Designing tables: relationships and normalisation", "Turn a messy spreadsheet into related tables in 1NF, 2NF and 3NF, with the constraints that keep the data true."],
      ["T1.8", "Changing data safely: transactions and indexes", "Insert, update and delete without surprises, group changes into a transaction, and see what an index changes in the query plan."]
    ] },
    { ref: "T1B", track: "T1", title: "SQL from C#", strands: ["E"], where: "rider", lessons: [
      ["T1.9", "Microsoft.Data.Sqlite: connections and readers", "Open a SQLite database from C#, run a command and read its rows."],
      ["T1.10", "Parameters, never concatenation", "Pass values as parameters, and see SQL injection happen to code that glues strings together."],
      ["T1.11", "Transactions and a small repository", "Wrap changes in a transaction and hide the SQL behind a repository class."]
    ] },
    { ref: "T1C", track: "T1", title: "Entity Framework Core", strands: ["E"], where: "rider", lessons: [
      ["T1.12", "Entities and DbContext", "Map classes to tables with EF Core and save objects without writing SQL."],
      ["T1.13", "LINQ to SQL: what gets translated", "Write LINQ that EF turns into SQL, and recognise what it cannot translate."],
      ["T1.14", "Migrations", "Change the model and let migrations change the database to match."],
      ["T1.15", "Relationships and loading", "Model one-to-many and many-to-many, and load related data on purpose."],
      ["T1.16", "Change tracking", "Know what EF is tracking, when SaveChanges writes, and when not to track."],
      ["T1.17", "N+1 and performance", "Spot the N+1 query, fix it, and measure the difference."]
    ] },
    { ref: "T1D", track: "T1", title: "HTTP and REST", strands: ["E"], where: "sandbox", lessons: [
      ["T1.18", "HTTP: methods, status codes and headers", "Read a request and a response line by line, and know what each status code promises."],
      ["T1.19", "HttpClient and JSON", "Call an API from C# and turn its JSON into objects and back."],
      ["T1.20", "Retries, timeouts and cancellation", "Survive a slow or failing server without hanging or hammering it."],
      ["T1.21", "REST design", "Design resources, URLs and status codes an API's users can guess."],
      ["T1.22", "Authentication: API keys, OAuth and JWT", "Prove who is calling, and keep the secret out of the code."]
    ] },
    { ref: "T1E", track: "T1", title: "Networking", strands: ["S"], where: "rider", lessons: [
      ["T1.23", "IP, DNS and ports", "Follow a request from a name to an address to a program listening on a port."],
      ["T1.24", "TCP and UDP", "Compare a reliable stream with fire-and-forget datagrams, and know which an app wants."],
      ["T1.25", "Sockets: a client and a server", "Write a TCP server and client that talk over your own machine."]
    ] },
    { ref: "T1F", track: "T1", title: "Building an API", strands: ["E"], where: "rider", lessons: [
      ["T1.26", "ASP.NET Core minimal APIs", "Serve your own endpoints with a few lines of ASP.NET Core."],
      ["T1.27", "Persistence, configuration and secrets", "Give the API a database, settings per environment and secrets that never reach Git."],
      ["T1.28", "Testing an API", "Test every endpoint end to end with WebApplicationFactory."]
    ] },
    { ref: "T2A", track: "T2", title: "Your first window", strands: ["L", "E"], where: "rider", lessons: [
      ["T2.1", "GUI fundamentals: the event loop, windows and controls", "See how a desktop app waits for events instead of running top to bottom, and put controls in a window."],
      ["T2.2", "Layout: panels, grids and sizing", "Arrange controls with StackPanel, Grid and DockPanel so the window still works narrow or wide."],
      ["T2.3", "Events and code-behind", "Answer clicks, typing and choices in C#, and keep the sums apart from the window."]
    ] },
    { ref: "T2B", track: "T2", title: "XAML, styles and binding", strands: ["L", "E"], where: "rider", lessons: [
      ["T2.4", "XAML in depth: markup, resources and templates", "Read and write XAML as objects and properties, share resources, and shape controls with templates."],
      ["T2.5", "Styles and themes", "Style controls with selectors and classes, and follow light and dark themes."],
      ["T2.6", "Data binding", "Bind a control to a property instead of copying values in and out by hand."],
      ["T2.7", "Change notification and lists", "Tell the UI a value changed with INotifyPropertyChanged, and show lists with ObservableCollection and data templates."]
    ] },
    { ref: "T2C", track: "T2", title: "MVVM", strands: ["L", "E"], where: "rider", lessons: [
      ["T2.8", "Commands", "Turn buttons and keys into commands that know when they can run."],
      ["T2.9", "MVVM with CommunityToolkit.Mvvm", "Split the app into views, view models and a model, with source generators doing the plumbing."],
      ["T2.10", "Files and dialogs", "Open and save files through the storage provider, and ask the user with dialogs."],
      ["T2.11", "Testing the UI headless", "Test view models directly and whole windows with Avalonia.Headless: bindings, commands, focus."]
    ] },
    { ref: "T2D", track: "T2", title: "Async apps and services", strands: ["E"], where: "rider", lessons: [
      ["T2.12", "Dependency injection in a desktop app", "Build the app from services with Microsoft.Extensions.DependencyInjection."],
      ["T2.13", "Async UI that never freezes", "Keep the UI thread free with async and await, timers and the dispatcher."],
      ["T2.14", "Calling an API, with errors", "Load data from the network with loading, empty and error states, and cancel what is no longer wanted."],
      ["T2.15", "Settings and notifications", "Remember the user's choices between runs and tell them when something happens."]
    ] },
    { ref: "T2E", track: "T2", title: "A complete app", strands: ["L", "E"], where: "rider", lessons: [
      ["T2.16", "Navigation", "Move between pages with view models in charge of where the app goes."],
      ["T2.17", "Validation", "Check input as it is typed and show errors beside the field that caused them."],
      ["T2.18", "Accessibility", "Make every control reachable by keyboard and named for a screen reader."],
      ["T2.19", "Responsive layouts", "Adapt the layout to the window's size without a second copy of the UI."],
      ["T2.20", "Packaging and publishing", "Publish a self-contained app for macOS and Windows, with an icon and a version."]
    ] },
    /* the Python path (docs/code-plan.md §3.6, docs/python-plan.md) */
    { ref: "PY1", track: "PY", title: "Python from C#", strands: ["L"], where: "python", lessons: [
      ["PY1.1", "From Program.cs to main.py", "Run a Python file, print and read text, and let indentation do the work of braces."],
      ["PY1.2", "Names, numbers and None", "Use names that hold any type, whole numbers with no limit, the two divisions, and None."],
      ["PY1.3", "Strings and f-strings", "Slice, search, split and format text, and build it with f-strings."],
      ["PY1.4", "Decisions and loops", "Branch with if, elif and match, loop with for and while, and know what counts as true."],
      ["PY1.5", "Lists and slicing", "Grow, change, slice and sort lists, and know when two names share one list."],
      ["PY1.6", "Tuples, unpacking and sets", "Return several values at once, take them apart by name, and use sets for membership and overlap."],
      ["PY1.7", "Dictionaries", "Look values up by key, count and group with a dictionary, and handle a missing key."],
      ["PY1.8", "Comprehensions and sorting by key", "Build lists, sets and dictionaries in one line, and sort by anything."],
      ["PY1.9", "Functions", "Write functions with defaults, keyword arguments, *args and **kwargs, and avoid the mutable default."],
      ["PY1.10", "Modules and the standard library", "Split a program into modules, guard its entry point, and use the batteries that come with Python."]
    ] },
    { ref: "PY2", track: "PY", title: "Pythonic code", strands: ["L", "E"], where: "python", lessons: [
      ["PY2.1", "Exceptions", "Catch exactly what you expect, raise your own errors, and ask forgiveness rather than permission."],
      ["PY2.2", "Files, paths and with", "Read and write text files with pathlib, and let with close them."],
      ["PY2.3", "CSV and JSON", "Read and write tables and nested data with the standard library."],
      ["PY2.4", "Classes", "Write a class with attributes, methods and properties, and see what self is."],
      ["PY2.5", "Dunder methods", "Make your objects print, compare, add, count and index like the built-in ones."],
      ["PY2.6", "Dataclasses and enums", "Get the constructor, printing and equality written for you, and name a fixed set of choices."],
      ["PY2.7", "Inheritance and duck typing", "Share behaviour through a base class, and accept anything that has the right methods."],
      ["PY2.8", "Iterators and generators", "Produce values one at a time with yield, and see what a for loop really does."],
      ["PY2.9", "Context managers", "Write your own with block, so clean-up always happens."],
      ["PY2.10", "Closures and decorators", "Pass functions around, remember values between calls, and wrap a function without changing it."],
      ["PY2.11", "Type hints and mypy", "Say what your functions take and return, and let a checker find the mistakes before a run does."]
    ] },
    { ref: "PY3", track: "PY", title: "Tooling, testing and NumPy", strands: ["E"], where: "python", lessons: [
      ["PY3.1", "Environments and packages", "Give each project its own packages with venv, pip and uv, and pin what it needs."],
      ["PY3.2", "Laying out a project", "Turn a script into a package with a pyproject.toml, a src folder and a command."],
      ["PY3.3", "Testing: the first tests", "Write small tests with plain assert, and read what a failing one tells you."],
      ["PY3.4", "Testing: fixtures and parameters", "Share set-up with fixtures, run one test over many cases, and test errors and files."],
      ["PY3.5", "Debugging, logging and timing", "Read a traceback from the bottom up, log instead of printing, and measure before optimising."],
      ["PY3.6", "Notebooks", "Work in cells with Jupyter, and avoid the out-of-order trap."],
      ["PY3.7", "A first look at NumPy", "Do arithmetic on whole arrays at once instead of writing the loop."],
      ["PY3.8", "Practise: the gradebook, in Python", "Port the C# gradebook to idiomatic Python, with its own tests."]
    ] },
    { ref: "PB1", track: "PB", title: "Machine learning from scratch", strands: ["S"], where: "python", lessons: [
      ["PB1.1", "Learning from data", "Turn a question into features and labels, hold back a test set, and beat a baseline."],
      ["PB1.2", "Data as matrices", "Hold a data set in arrays, standardise it, and measure distance without a loop."],
      ["PB1.3", "Linear regression", "Fit the line that makes the squared error smallest, and read what its weights say."],
      ["PB1.4", "Gradient descent", "Walk downhill to the best weights, and choose a learning rate that gets there."],
      ["PB1.5", "Logistic regression", "Predict a probability, turn it into a yes or no, and train it with cross-entropy."],
      ["PB1.6", "k-nearest neighbours", "Classify a point by its closest neighbours, and see what k does."],
      ["PB1.7", "k-means clustering", "Find groups in data that has no labels."],
      ["PB1.8", "Decision trees", "Split on the question that separates the classes best, and stop before it memorises."],
      ["PB1.9", "A neural network: the forward pass", "Stack layers and activations, and see why the bends matter."],
      ["PB1.10", "Backpropagation", "Work out every weight's gradient with the chain rule, check it, and train a network."]
    ] },
    { ref: "PB2", track: "PB", title: "The tools, used honestly", strands: ["S", "E"], where: "python", lessons: [
      ["PB2.1", "Clean data, and leakage", "Repair and split real data without letting the answer leak into training."],
      ["PB2.2", "scikit-learn", "Use one interface, fit and predict, for every model, and put the steps in a pipeline."],
      ["PB2.3", "Judging a classifier", "Read a confusion matrix, and choose between precision and recall."],
      ["PB2.4", "Overfitting and cross-validation", "Tell learning from memorising, and tune a model without fooling yourself."],
      ["PB2.5", "PyTorch: tensors and autograd", "Use tensors that work out their own gradients."],
      ["PB2.6", "PyTorch: the training loop", "Train a network in batches, and save the best one."],
      ["PB2.7", "Convolutional networks", "Slide a small filter over an image, and build a CNN from it."],
      ["PB2.8", "Project: a digit recogniser", "Read handwritten digits with your own network, then with PyTorch."],
      ["PB2.9", "Project: a text classifier", "Sort messages by what they say, and report the result honestly."]
    ] },
    { ref: "PB3", track: "PB", title: "Language models", strands: ["S", "E"], where: "python", lessons: [
      ["PB3.1", "Tokens", "Split text the way a language model does, with byte-pair encoding."],
      ["PB3.2", "Embeddings", "Turn words into vectors, and measure how close two meanings are."],
      ["PB3.3", "Attention", "Let each token look at the others, and work out by how much."],
      ["PB3.4", "A transformer", "Put attention, position and feed-forward layers together, and sample text from it."],
      ["PB3.5", "Project: a character-level mini-GPT", "Train a tiny language model on a small text, and watch it learn to spell."],
      ["PB3.6", "Calling a model well", "Write a prompt that says what you need, and handle its answer, cost and failures."],
      ["PB3.7", "Structured output and tools", "Get JSON you can check, and let a model ask your code to act."],
      ["PB3.8", "Retrieval: answers from your notes", "Find the right passages, and have the model answer from them with sources."],
      ["PB3.9", "Evaluating, local models and responsibility", "Test an AI feature, run a model on your own machine, and know when not to use one."]
    ] }
  ];

  window.KOS_DATA.code = {
    id: "code",
    name: "Code",
    board: "C# and .NET",
    labelL: "What this lesson covers",
    labelR: "Where it leads",
    sections: UNITS.concat(TRACK_PARTS).map(function (u) {
      return {
        ref: u.ref, title: u.title, stage: u.stage || u.track || null, strands: u.strands, where: u.where, track: u.track || null, db: u.db || null, project: u.project || null,
        children: u.lessons.map(function (l) { return { ref: l[0], title: l[1], content: [l[2]] }; })
      };
    })
  };

  /* ---------------- what only Code needs ---------------- */
  /* an entry several files build (a capstone, a Rider project): each lays
     its part over what is there. While a bundle is still to load, what is
     there is a stand-in that knows which fields it is owed (js/core/lazy.js) */
  function merged(id, prev, o) {
    if (window.KOS && KOS.lazy) return KOS.lazy.merge(prev, Object.assign({ id: id }, o));
    return Object.assign({ id: id }, prev || {}, o);
  }
  window.KOS_CODE = {
    STRANDS: {
      L: { name: "C# and .NET", short: "L" },
      E: { name: "Software engineering", short: "E" },
      S: { name: "Computer science", short: "S" }
    },
    WHERE: {
      app: { label: "In-app", mark: "▸", hint: "Runs on this device with the in-app runner." },
      sandbox: { label: "In-app sandbox", mark: "▹", hint: "Needs the full .NET runtime, offered from unit 7." },
      rider: { label: "Rider", mark: "⌘", hint: "Built in JetBrains Rider and brought back as a validation report." },
      external: { label: "External tools", mark: "⇱", hint: "Needs tools outside KurenaiOS, such as Python, Docker or a GPU." },
      python: { label: "Python", mark: "◈", hint: "Runs on this device in real Python, downloaded once the first time a lesson needs it." },
      sql: { label: "SQL sandbox", mark: "▤", hint: "Runs on this device in SQLite, fetched once the first time a lesson runs SQL." }
    },
    /* the core path: four stages and the bridge between stages 2 and 3 */
    STAGES: [
      { id: 1, title: "Foundations", units: ["U1", "U2", "U3"], capstone: "C1" },
      { id: 2, title: "Working with data", units: ["U4", "U5", "U6"], capstone: "C2" },
      { id: "B", title: "Your real toolkit", units: ["B"], bridge: true },
      { id: 3, title: "Object-oriented C#", units: ["U7", "U8", "U9"], capstone: "C3" },
      { id: 4, title: "Professional practice", units: ["U10", "U11", "U12"], capstone: "C4" }
    ],
    CAPSTONES: {
      C1: { title: "Text adventure engine", where: "app" },
      C2: { title: "Gradebook from a CSV", where: "app" },
      C3: { title: "A shop with plugins and LINQ reports", where: "sandbox" },
      C4: { title: "A small service, tested", where: "rider" },
      /* a track's capstone: no stage; the last part's Rider project is its build */
      CT1: { title: "The Planner goes online", where: "rider", track: "T1" },
      CT2: { title: "The Planner on the desktop", where: "rider", track: "T2" },
      /* capstone 2 again, in Python, on its own cases (docs/python-plan.md) */
      CPY: { title: "The gradebook, in Python", where: "python", track: "PY" }
    },
    /* optional modules that go further into a core unit (plan §3.2) */
    DEEPENING: [
      { id: "D1", title: "Advanced C# and the runtime", lessons: 14, strands: ["L"], where: "sandbox", needs: ["U7", "U8", "U9"],
        about: "Iterators and yield, Span<T>, memory and the garbage collector, reflection, generic variance and immutability." },
      { id: "D2", title: "Concurrency and parallelism", lessons: 10, strands: ["L", "S"], where: "rider", needs: ["U11"],
        about: "Threads, tasks, races and locks, concurrent collections, channels and PLINQ." },
      { id: "D3", title: "Algorithms and problem solving", lessons: 16, strands: ["S"], where: "app", needs: ["U12"],
        about: "Heaps, tries, union-find, minimum spanning trees, dynamic programming, greedy and backtracking." },
      { id: "D4", title: "Software design and architecture", lessons: 12, strands: ["E"], where: "rider", needs: ["U10"],
        about: "Patterns, dependency injection, layered and clean architecture, logging and options." },
      { id: "D5", title: "Testing in depth", lessons: 10, strands: ["E"], where: "rider", needs: ["U10"],
        about: "Integration tests, mocking, property-based tests, coverage, mutation testing and profiling." },
      { id: "D6", title: "Tooling, Git and collaboration", lessons: 10, strands: ["E"], where: "rider", needs: ["B"],
        about: "Rebase and conflicts, pull requests, GitHub Actions, packaging, analyzers and versioning." }
    ],
    /* whole areas of programming (plan §3.3); each has a taster and a capstone */
    TRACKS: [
      { id: "T1", title: "Connectivity and persistence", lessons: 28, strands: ["E", "S"], where: "rider", needs: ["U7", "U11"],
        taster: "Contacts on SQLite", about: "Databases and SQL, Entity Framework Core, HTTP and REST, networking and a web API." },
      { id: "T2", title: "User interfaces and desktop apps (Avalonia)", lessons: 20, strands: ["L", "E"], where: "rider", needs: ["U7", "U9"],
        taster: "Your first window", about: "Windows, layout, events, XAML, data binding, MVVM and headless UI tests." },
      { id: "T3", title: "AI in .NET apps", lessons: 12, strands: ["E", "S"], where: "rider", needs: ["U9", "U11"],
        taster: "Ask a model from C#", about: "Calling models from C#, embeddings, tool calling with approval, RAG, evaluation and ONNX inference — the product side; the ML maths is in the Python path's AI track." },
      { id: "T4", title: "Web development", lessons: 22, strands: ["E"], where: "external", needs: ["U9"],
        taster: "A page in a sandbox", about: "HTML, CSS, JavaScript and TypeScript, the DOM, fetch and full-stack with ASP.NET Core." },
      { id: "T5", title: "Game development and graphics", lessons: 26, strands: ["L", "S"], where: "rider", needs: ["U7"],
        taster: "Bouncing ball", about: "The game loop, vectors and motion, collisions, MonoGame, then Unity — scenes, components, physics, UI and builds — with the rules in a tested .NET library; projects include the Gacha Lab, a pull simulator." },
      { id: "T6", title: "Security", lessons: 10, strands: ["E", "S"], where: "rider", needs: ["U10"],
        taster: "Threat-model a login", about: "Threat modelling, the OWASP top 10 in .NET, authentication, hashing and secrets." },
      { id: "T7", title: "Cloud, DevOps and deployment", lessons: 10, strands: ["E"], where: "external", needs: ["U10", "U11"],
        taster: "A first GitHub Action", about: "Containers, CI/CD with GitHub Actions, deployment, monitoring and cost." },
      { id: "T8", title: "Computer systems", lessons: 14, strands: ["S"], where: "app", needs: ["U12"],
        taster: "How C# runs", about: "Data representation, the CPU and memory, IL and the JIT, operating systems and low-level C#." },
      { id: "T9", title: "Theory of computation", lessons: 12, strands: ["S"], where: "app", needs: ["U12"],
        taster: "A tiny calculator language", about: "Automata, grammars and parsing, an interpreter in C#, computability and complexity." },
      { id: "PY", title: "Python for a C# programmer", lessons: 29, strands: ["L", "E"], where: "python", needs: ["U6"],
        taster: "From Program.cs to main.py", about: "Python beside the C# you know: its types, collections and functions, then classes, generators, decorators and type hints, then environments, pytest, notebooks and a first look at NumPy." },
      { id: "PB", title: "AI, ML and language models", lessons: 28, strands: ["S", "E"], where: "python", needs: ["PY3"],
        taster: "Learning from data", about: "Machine learning written from scratch in NumPy, from a straight line to a neural network; then scikit-learn and PyTorch, used honestly; then how language models work, and how to build with them." }
    ],
    /* filled by the lesson files (code-u*.js) through KOS_CODE.add() */
    CONCEPTS: {},
    TASKS: {},
    CARDS: {},
    /* the practice banks (11 Dec 2026): weekend projects; their steps, the
       Daily 20 bank and the katas are TASKS carrying a `bank` */
    WEEKEND: {},
    /* the error decoder (frame 26f2): the compiler's or runtime's words, one
       plain sentence, and what usually causes it */
    ERRORS: {
      CS0103: { plain: "You used a name C# has never seen at this point.", usually: "a typo, or a variable declared inside a block and used outside it." },
      CS0029: { plain: "A value of one type was put where another type is needed.", usually: "a string where a number is expected — parse it first." },
      CS0266: { plain: "This conversion can lose information, so C# wants you to say so with a cast.", usually: "a double stored in an int. Write (int) in front, or keep it a double." },
      CS0019: { plain: "This operator does not work between these two types.", usually: "comparing or adding a string and a number." },
      CS0165: { plain: "The variable is read before it has been given a value.", usually: "a variable declared without a value and only set inside an if." },
      CS0128: { plain: "The same name is declared twice in one scope.", usually: "writing int or var again when you meant to update the variable." },
      CS0136: { plain: "A name inside a block clashes with one outside it.", usually: "reusing an outer variable's name in a loop or lambda." },
      CS0161: { plain: "Not every path through the method returns a value.", usually: "an if without an else, or a loop with no return after it." },
      CS1002: { plain: "C# expected a semicolon to end the statement.", usually: "a missing ; at the end of the line above." },
      CS1010: { plain: "A string or character literal was not closed.", usually: "a missing closing quote." },
      CS1061: { plain: "That type has no member with this name.", usually: "Length on a List or Dictionary (they use Count), or a typo in a method name." },
      CS1501: { plain: "No version of this method takes that many arguments.", usually: "an extra or missing argument." },
      CS1503: { plain: "An argument has the wrong type for this parameter.", usually: "passing a string where the method wants a number." },
      CS7036: { plain: "A required argument is missing from the call.", usually: "calling a method with fewer arguments than it declares." },
      CS0220: { plain: "This constant arithmetic overflows its type at compile time.", usually: "int.MaxValue + 1 written out as constants." },
      CS0428: { plain: "A method was used as if it were a value.", usually: "forgetting the () on a method call, such as Count instead of Count()." },
      CS0021: { plain: "This value cannot be indexed with [ ].", usually: "indexing a sequence; call ToList() or ElementAt first." },
      /* classes, objects and nullable (unit 7) */
      CS0246: { plain: "C# does not know a type or namespace with this name.", usually: "a misspelt class name, or a missing using." },
      CS0104: { plain: "Two namespaces in scope both have a type with this name.", usually: "two usings that clash; write the full name or an alias." },
      CS0120: { plain: "An instance member was used through the class, with no object.", usually: "calling a non-static method as ClassName.Method(); make an object first." },
      CS0122: { plain: "This member is private (or protected) and cannot be reached from here.", usually: "reading a private field from outside its class, or from a derived class." },
      CS0191: { plain: "A readonly field can only be set in its declaration or a constructor.", usually: "assigning a readonly field in an ordinary method." },
      CS0200: { plain: "This property has no setter you can use.", usually: "assigning a get-only property outside the constructor." },
      CS0272: { plain: "The property's setter is private.", usually: "setting a { get; private set; } property from outside the class." },
      CS0712: { plain: "A static class cannot be created with new.", usually: "new on a class that only holds static members." },
      CS1717: { plain: "A variable is assigned to itself (warning).", usually: "name = name; in a constructor; write this.name = name;." },
      CS8600: { plain: "A value that may be null is stored in a variable that says it never is (warning).", usually: "Console.ReadLine() into a string; use string? or ?? \"\"." },
      CS8602: { plain: "A value that may be null is used without checking (warning).", usually: "calling a member on a string? or a field that was never set." },
      CS8604: { plain: "A value that may be null is passed where null is not allowed (warning).", usually: "passing a string? to a parameter of type string." },
      CS8618: { plain: "A non-nullable field or property may be left null by the constructor (warning).", usually: "a string or object member that no constructor sets; give it a value or make it nullable." },
      CS8625: { plain: "null is written where the type says it never is null (warning).", usually: "assigning null to a string; declare it string?." },
      CS8803: { plain: "Top-level statements must come before type declarations.", usually: "a class, enum or record written above the program's statements." },
      CS8852: { plain: "This property is init-only: set it when the object is created, not afterwards.", usually: "assigning a record's positional property; use with { … } instead." },
      /* inheritance, interfaces and value types (unit 8) */
      CS0115: { plain: "There is no base method with this signature to override.", usually: "a different parameter list, or a typo in the name." },
      CS0114: { plain: "This method hides an inherited virtual method (warning).", usually: "forgetting override; through a base variable the old method runs." },
      CS0144: { plain: "An abstract class or interface cannot be created with new.", usually: "new Shape() when Shape is abstract; create a concrete derived class." },
      CS0216: { plain: "An operator must be declared with its pair.", usually: "== without !=, or < without >." },
      CS0500: { plain: "An abstract member cannot have a body.", usually: "an abstract method written with { }; end it with ; instead." },
      CS0506: { plain: "Only a virtual, abstract or override method can be overridden.", usually: "override on a base method that is not marked virtual." },
      CS0509: { plain: "This base class is sealed and cannot be inherited from.", usually: "deriving from string or another sealed type; hold one instead." },
      CS0525: { plain: "An interface cannot hold fields.", usually: "data in an interface; declare a property { get; } instead." },
      CS0534: { plain: "The class does not implement an abstract member it inherits.", usually: "a derived class missing an override of an abstract method." },
      CS0535: { plain: "The class does not implement every member of an interface it promises.", usually: "a missing method or property, or one with a different signature." },
      CS0558: { plain: "An operator must be public and static.", usually: "operator + written as an instance method." },
      CS1612: { plain: "A struct returned by a property or indexer is a copy, so changing it would be lost.", usually: "list[0].X = 5 on a List of structs; replace the whole element." },
      CS1654: { plain: "A foreach variable is read-only.", usually: "changing a struct's field through the loop variable; use a for loop." },
      CS1721: { plain: "A class can have only one base class.", usually: "two classes after the colon; make the extra ones interfaces." },
      CS8509: { plain: "The switch expression does not cover every value (warning).", usually: "no _ arm; a missing value throws SwitchExpressionException." },
      CS8510: { plain: "This arm can never match: an earlier arm already covers it.", usually: "a general pattern above a more specific one; reorder them." },
      /* generics, delegates, LINQ and iterators (unit 9) */
      CS0070: { plain: "An event can only be raised (or replaced) inside the class that declares it.", usually: "Invoke or = on an event from outside; use += and -= there." },
      CS0123: { plain: "No version of this method matches the delegate's parameters and return type.", usually: "a method of the wrong shape assigned to a Func or Action." },
      CS0305: { plain: "This generic type needs its type arguments.", usually: "new List() instead of new List<int>()." },
      CS0311: { plain: "The type argument does not satisfy the generic method's constraint.", usually: "a type that does not implement the interface named in where T : …." },
      CS0411: { plain: "C# cannot work out the type arguments from the call.", usually: "a generic method whose arguments do not mention T; write Make<int>()." },
      CS1106: { plain: "Extension methods must be in a non-generic static class.", usually: "the class holding a this-parameter method is not static." },
      CS1622: { plain: "An iterator cannot return a value; it yields its items.", usually: "return list; inside a method with yield return." },
      CS1623: { plain: "An iterator cannot have ref or out parameters.", usually: "ref on a parameter of a method that uses yield." },
      CS1643: { plain: "Not every path through the lambda returns a value.", usually: "an if inside a statement lambda without a return after it." },
      CS8917: { plain: "The lambda's type cannot be worked out.", usually: "var f = x => …; give x a type or assign it to a Func." },
      /* Python (the Python path): its exceptions by name */
      SyntaxError: { plain: "Python could not read this line, so nothing ran.", usually: "a missing colon, bracket or quote — often on the line above the one it names." },
      IndentationError: { plain: "The spaces at the start of a line do not fit the block it is in.", usually: "a body that is not indented under its colon, or one line pushed in by accident." },
      TabError: { plain: "Tabs and spaces are mixed in one block.", usually: "code pasted from two places. Use four spaces everywhere." },
      NameError: { plain: "The code used a name that has no value yet.", usually: "a typo, a missing import, or a line that runs before the one that sets it." },
      UnboundLocalError: { plain: "A function read its own variable before setting it.", usually: "assigning to an outer name inside a function, which makes the name local all through it." },
      TypeError: { plain: "A value of the wrong type was used, or a call has the wrong arguments.", usually: "joining a string and a number with +, or a missing argument." },
      ValueError: { plain: "The type is right but the value is not one it can use.", usually: "int() on text that is not a whole number, or unpacking the wrong number of items." },
      IndexError: { plain: "The code asked for a position the sequence does not have.", usually: "an index equal to len(…); the last one is len(…) - 1, or just -1." },
      KeyError: { plain: "The dictionary does not have this key.", usually: "reading with [ ] when the key might be missing. Use .get(key) or test with in." },
      AttributeError: { plain: "This value has no attribute or method with that name.", usually: "a value that is None, or a method that belongs to another type." },
      ZeroDivisionError: { plain: "A number was divided by zero.", usually: "an average over an empty list. Check the length first." },
      ModuleNotFoundError: { plain: "Python cannot find a module with this name.", usually: "a typo, or a package that is not installed in this environment." },
      ImportError: { plain: "The module was found, but not the name you asked it for.", usually: "a typo after import, or your own file having the same name as a library's." },
      FileNotFoundError: { plain: "There is no file at that path.", usually: "a path relative to a different folder from the one you are in." },
      FileExistsError: { plain: "The file or folder is already there.", usually: "opening with mode x, or mkdir without exist_ok=True." },
      AssertionError: { plain: "An assert found its condition false.", usually: "a test that caught something: compare the two sides it names." },
      StopIteration: { plain: "next() was called on an iterator with nothing left.", usually: "reading past the end; give next() a default as its second argument." },
      RecursionError: { plain: "A function called itself too many times.", usually: "a base case that is missing or never reached." },
      JSONDecodeError: { plain: "The text is not valid JSON.", usually: "single quotes, a trailing comma, or an empty file." },
      UnicodeDecodeError: { plain: "The file's bytes are not in the encoding used to read them.", usually: "a missing encoding=\"utf-8\", or a file that is not text." },
      FrozenInstanceError: { plain: "A frozen dataclass cannot be changed.", usually: "assigning to a field; make a changed copy with dataclasses.replace." },
      EOFError: { plain: "input() was called, but there was no more input.", usually: "reading more lines than there are." },
      FormatException: { plain: "The text could not be read as a number.", usually: "parsing input that is empty or contains letters. TryParse avoids the crash." },
      OverflowException: { plain: "The value is too big or too small for its type.", usually: "parsing or converting a number outside the type's range in a checked context." },
      DivideByZeroException: { plain: "An integer was divided by zero.", usually: "a count or divisor that can be 0 — check it first." },
      IndexOutOfRangeException: { plain: "The code asked for an item past the end of the array.", usually: "a loop with <= Length. Use < Length." },
      ArgumentOutOfRangeException: { plain: "An index or argument is outside the allowed range.", usually: "an index of Count or more on a List, or a negative length." },
      NullReferenceException: { plain: "Something was null when the code used it.", usually: "a value that was never set, such as Console.ReadLine at the end of input." },
      KeyNotFoundException: { plain: "The code read a key the Dictionary does not have.", usually: "reading with [ ] instead of TryGetValue or GetValueOrDefault." },
      InvalidOperationException: { plain: "The operation is not allowed in the object's current state.", usually: "changing a collection inside its own foreach, or First() on an empty sequence." },
      ArgumentException: { plain: "An argument was refused as invalid.", usually: "a constructor guarding its rules, or a duplicate key in ToDictionary." },
      InvalidCastException: { plain: "The object is not of the type it was cast to.", usually: "(Circle)shape when the shape is a Square; test with is first." },
      SwitchExpressionException: { plain: "A value matched no arm of a switch expression.", usually: "a switch with no _ arm (warning CS8509)." },
      StackOverflow: { plain: "A method called itself too deeply.", usually: "a recursive method whose base case is never reached." },
      TIMEOUT: { plain: "The program did not finish in time.", usually: "a loop whose condition never becomes false." }
    },
    /* A lesson is AUTHORED as its contract's layers, one {page} each (the
       problem, core idea, rules, variations, under the hood, choosing,
       pitfalls, connections, good practice, practise, quick reference).
       Layers with code keep their own page. A SHORT text-only layer (no
       listing, a few lines) is not worth a page of its own: a run of them
       becomes one page, and a lone one joins the page before it (or, at the
       start, the page after), each keeping its title as a {sec} heading.
       The fold happens once, when the lesson registers. */
    THIN: 900,
    compose: function (notes) {
      var layers = [], cur = null;
      (notes || []).forEach(function (b) {
        if (b && b.page) { cur = { title: b.page, blocks: [] }; layers.push(cur); }
        else if (cur) cur.blocks.push(b);
      });
      if (!layers.length) return notes;
      function hasCode(blocks) {
        return blocks.some(function (b) { return b && typeof b === "object" && (b.run || b.code || (b.callout && hasCode(b.callout.body || []))); });
      }
      function thin(l) {
        return l.title !== "Quick reference" && !hasCode(l.blocks) && JSON.stringify(l.blocks).length < window.KOS_CODE.THIN;
      }
      var PRACTICE = ["Connections", "Good practice", "Practise"];
      var pages = [], front = [];
      for (var i = 0; i < layers.length; i++) {
        var l = layers[i];
        if (!thin(l)) {
          var title = front.length && front[0].title === "The problem it solves" && l.title === "Core idea" ? "The idea" : l.title;
          pages.push({ title: title, parts: front.concat([l]) });
          front = [];
          continue;
        }
        /* the closing layers (connections, good practice, practise) share a
           page; any other short layer joins the page it follows */
        var run = [l];
        if (PRACTICE.indexOf(l.title) >= 0) {
          while (i + 1 < layers.length && thin(layers[i + 1]) && PRACTICE.indexOf(layers[i + 1].title) >= 0) run.push(layers[++i]);
        }
        if (run.length > 1) pages.push({ title: "Connections and practice", parts: run });
        else if (pages.length) pages[pages.length - 1].parts.push(l);
        else front.push(l);
      }
      if (front.length) pages.push({ title: front[0].title, parts: front });
      var out = [];
      pages.forEach(function (pg) {
        out.push({ page: pg.title });
        pg.parts.forEach(function (l) {
          if (pg.parts.length > 1) out.push({ sec: l.title });
          out = out.concat(l.blocks);
        });
      });
      return out;
    },
    lesson: function (ref, o) {
      o.notes = window.KOS_CODE.compose(o.notes);
      window.KOS_CONTENT = window.KOS_CONTENT || {};
      window.KOS_CONTENT["code:" + ref] = o;
    },
    /* lesson files register their concepts, tasks and retrieval cards here */
    add: function (o) {
      var K = window.KOS_CODE;
      ["CONCEPTS", "TASKS", "CARDS"].forEach(function (k) {
        var src = o[k.toLowerCase()];
        if (!src) return;
        Object.keys(src).forEach(function (id) {
          /* CO-17: an id registered twice replaced the first silently;
             smoke75 refuses any entry here */
          /* (a stand-in for a bundle not loaded yet is not a first
             registration, js/core/lazy.js) */
          if (K[k][id] && !(window.KOS && KOS.lazy && KOS.lazy.isStub(K[k][id]))) (K.DUPES = K.DUPES || []).push(k + ":" + id);
          K[k][id] = Object.assign({ id: id }, src[id]);
        });
      });
      var put = function (id, t) { if (K.TASKS[id]) (K.DUPES = K.DUPES || []).push("TASKS:" + id); K.TASKS[id] = t; };
      [["daily", "daily"], ["katas", "kata"]].forEach(function (b) {
        Object.keys(o[b[0]] || {}).forEach(function (id) { put(id, Object.assign({ id: id, bank: b[1] }, o[b[0]][id])); });
      });
      Object.keys(o.weekend || {}).forEach(function (id) {
        var w = o.weekend[id];
        if (K.WEEKEND[id]) (K.DUPES = K.DUPES || []).push("WEEKEND:" + id);
        K.WEEKEND[id] = Object.assign({ id: id }, w, { steps: (w.steps || []).map(function (s) { return s.id; }) });
        (w.steps || []).forEach(function (s) { put(s.id, Object.assign({ id: s.id, bank: "weekend", wp: id, lesson: w.lesson }, s)); });
      });
    },
    /* a capstone's whole content (frame 26l), released like a unit: the
       quiz, brief, starter, milestones of acceptance cases, rubric and the
       gates' reference answer join the stage's entry in CAPSTONES */
    capstone: function (id, o) {
      var K = window.KOS_CODE;
      K.CAPSTONES[id] = merged(id, K.CAPSTONES[id], o);
    },
    /* a Rider project (docs/code-plan.md §9, frame 26m): its brief, the
       scaffold's files, the milestones and their checks, which files are
       protected, and its reward; built in Rider, validated by
       assets/code/validator/validate.cs, brought back as a report */
    PROJECTS: {},
    project: function (id, o) {
      var K = window.KOS_CODE;
      /* the lesson file gives the brief and milestones, a generated file
         (tools/gen_code_projects.mjs) the scaffold's files: merged */
      K.PROJECTS[id] = merged(id, K.PROJECTS[id], o);
    }
  };
})();
