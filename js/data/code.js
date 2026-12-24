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
    { ref: "T3A", track: "T3", title: "Talking to a model", strands: ["E"], where: "sandbox", lessons: [
      ["T3.1", "Ask a model from C#", "Send messages with roles through one interface, keep the key out of the code, and test against a stand-in."],
      ["T3.2", "Streaming, limits and cost", "Show an answer as it arrives, cancel it, retry what may be retried, and count what it costs."],
      ["T3.3", "Answers your program can read", "Ask for JSON that fits a C# type, check it, and decide what to do when it does not fit."]
    ] },
    { ref: "T3B", track: "T3", title: "Search by meaning", strands: ["E", "S"], where: "sandbox", lessons: [
      ["T3.4", "Embeddings and cosine similarity", "Turn text into vectors and measure how close two meanings are."],
      ["T3.5", "A search over your notes", "Index notes once, search them by meaning, and know when words work better."],
      ["T3.6", "Running a model inside your app", "Load an ONNX model with ONNX Runtime, and see what a local model gives and costs."]
    ] },
    { ref: "T3C", track: "T3", title: "Models that use tools", strands: ["E"], where: "sandbox", lessons: [
      ["T3.7", "Tools and the calling loop", "Offer the model methods it may ask for, run them, and send the results back."],
      ["T3.8", "Approval before anything changes", "Let reading run freely and hold each change that matters for a yes, as KurenaiOS's own Assistant does."],
      ["T3.9", "Untrusted text, privacy and logs", "Treat what a model reads as data, send only what is needed, and record what was done."]
    ] },
    { ref: "T3D", track: "T3", title: "Grounded answers", strands: ["E", "S"], where: "sandbox", lessons: [
      ["T3.10", "Chunks and retrieval", "Cut notes into pieces worth finding and fetch the few that matter."],
      ["T3.11", "Answers with citations", "Build the prompt from sources, check every citation, and say so when the notes do not answer."],
      ["T3.12", "Evaluating an AI feature", "Measure retrieval and answers on a fixed set, so a change can be judged."]
    ] },
    /* the deepening modules (docs/code-plan.md §3.2): a part names its
       module in `track`, as a track's parts do */
    { ref: "D1A", track: "D1", title: "The language, further", strands: ["L"], where: "sandbox", lessons: [
      ["D1.1", "Iterators and yield", "Write a sequence as a method that pauses, and see what the compiler makes of it."],
      ["D1.2", "Deferred execution", "Know when a query runs, how often, and what it sees when it does."],
      ["D1.3", "Extension members, operators and indexers", "Add to types you do not own, and give your own types +, == and []."],
      ["D1.4", "Patterns in depth", "Combine list, property and relational patterns, and let the compiler find the case you forgot."],
      ["D1.5", "Immutability", "Use readonly, init, records and immutable collections, and know what each one really stops."]
    ] },
    { ref: "D1B", track: "D1", title: "Memory", strands: ["L", "S"], where: "sandbox", lessons: [
      ["D1.6", "Structs, copies and layout", "Predict every copy, size a struct, and choose between struct, class and record struct."],
      ["D1.7", "The stack, the heap and the garbage collector", "Say where a value lives, what keeps an object alive, and count what a method allocates."],
      ["D1.8", "IDisposable, properly", "Release what the collector cannot, in the right order, once, even when something fails."],
      ["D1.9", "Span and ref struct", "Work on a slice of memory without copying it, inside the rules that keep it safe."]
    ] },
    { ref: "D1C", track: "D1", title: "Types and metadata", strands: ["L"], where: "sandbox", lessons: [
      ["D1.10", "Constraints and variance", "Say what a type parameter must do, and why a list of cats is not a list of animals."],
      ["D1.11", "Reflection and attributes", "Read a type while the program runs, and act on attributes of your own."],
      ["D1.12", "Expression trees, a taste", "Hold a lambda as data, read it, and turn it into something else."],
      ["D1.13", "Source generators, a taste", "See code written by the compiler from your code, and when it beats reflection."],
      ["D1.14", "Project: MiniLinq and a zero-allocation reader", "Build your own Where, Select, Take and GroupBy, then a CSV reader that allocates nothing."]
    ] },
    { ref: "D2A", track: "D2", title: "Threads and shared data", strands: ["L", "S"], where: "sandbox", lessons: [
      ["D2.1", "Processes, threads and the thread pool", "Say what a thread is, what the pool does for you, and what starting one costs."],
      ["D2.2", "What await really does", "Follow a method through its pauses: the state machine, the continuation and the context."],
      ["D2.3", "Races, seen step by step", "Find the interleaving that loses an update, and prove it can happen."],
      ["D2.4", "Locks", "Protect shared data with lock, hold it briefly, and choose what to lock on."],
      ["D2.5", "Deadlock and starvation", "Spot the circle of waits, break it with an order, and keep the pool from starving."]
    ] },
    { ref: "D2B", track: "D2", title: "Working in parallel", strands: ["L", "S"], where: "sandbox", lessons: [
      ["D2.6", "Cancellation, timeouts and time", "Pass a token all the way down, link a timeout to it, and leave things tidy when it fires."],
      ["D2.7", "Interlocked, semaphores and concurrent collections", "Pick the smallest tool that makes shared data safe, and know what it does not promise."],
      ["D2.8", "Channels: producers and consumers", "Hand work from one task to another with a bounded queue that pushes back."],
      ["D2.9", "Parallel, PLINQ and what they cost", "Split work across cores, combine the results safely, and tell when it is not worth it."],
      ["D2.10", "Async streams", "Produce and consume values one at a time as they arrive, with await foreach."]
    ] },
    { ref: "D3A", track: "D3", title: "Structures and searches", strands: ["S"], where: "sandbox", lessons: [
      ["D3.1", "Attacking a problem", "Turn a statement into examples, a slow answer, a cost and then a better answer."],
      ["D3.2", "Heaps and priority queues", "Keep the smallest item at hand, and build the heap that does it."],
      ["D3.3", "Tries", "Store words by their letters and find every word that starts the same way."],
      ["D3.4", "Union-find", "Join groups and ask whether two things are connected, in almost no time."],
      ["D3.5", "Two pointers and sliding windows", "Replace a nested loop with two positions that only move forward."]
    ] },
    { ref: "D3B", track: "D3", title: "Graphs, greed and backtracking", strands: ["S"], where: "sandbox", lessons: [
      ["D3.6", "Topological sort", "Order tasks so nothing comes before what it needs, and find the cycle that makes it impossible."],
      ["D3.7", "Minimum spanning trees", "Connect everything for the least total cost with Kruskal's and Prim's algorithms."],
      ["D3.8", "Greedy, and when it fails", "Take the best step each time, prove it is safe, or find the case that breaks it."],
      ["D3.9", "Backtracking", "Try, undo and try again, and cut off branches that cannot work."],
      ["D3.10", "Bit manipulation", "Hold a set in one integer, and count, test and walk its members."]
    ] },
    { ref: "D3C", track: "D3", title: "Dynamic programming and text", strands: ["S"], where: "sandbox", lessons: [
      ["D3.11", "From recursion to a table", "Spot repeated subproblems, remember their answers, then fill a table from the bottom."],
      ["D3.12", "Two sequences", "Compare two strings cell by cell: longest common subsequence and edit distance."],
      ["D3.13", "Knapsacks and counting", "Choose items under a limit, and count the ways to make a total."],
      ["D3.14", "Finding text fast", "Search a long text without starting again after every mismatch."],
      ["D3.15", "Practise: the interview ladder", "Climb from warm-ups to hard problems, naming the pattern before you code."],
      ["D3.16", "Project: a timetable solver", "Order the lessons, place them greedily, then backtrack until every clash is gone."]
    ] },
    { ref: "D4A", track: "D4", title: "Patterns that earn their place", strands: ["E"], where: "sandbox", lessons: [
      ["D4.1", "Strategy: swapping a rule", "Pull a rule out of an if chain, pass it in, and know when a lambda is enough."],
      ["D4.2", "Factories: one place that builds things", "Put the choice of what to build in one place, so nothing else needs to know."],
      ["D4.3", "Adapter and facade", "Make a class you cannot change fit your code, and hide a messy one behind a small door."],
      ["D4.4", "Decorator", "Add a behaviour around an object without touching it, and stack several in the right order."],
      ["D4.5", "Observer", "Let many parts hear about a change without the source knowing them, and let them leave."],
      ["D4.6", "Command, and undo", "Turn an action into an object you can keep, repeat and take back."]
    ] },
    { ref: "D4B", track: "D4", title: "The shape of an application", strands: ["E"], where: "sandbox", lessons: [
      ["D4.7", "Modelling the domain", "Give the ideas in a problem their own types, so a wrong state cannot be built."],
      ["D4.8", "Repositories: where data lives", "Hide storage behind an interface the rest of the program understands."],
      ["D4.9", "Exceptions or results", "Decide what is a bug, what is an ordinary no, and how each one travels."],
      ["D4.10", "Layers and clean architecture", "Point every dependency inwards, and see which change now touches one place."]
    ] },
    { ref: "D4C", track: "D4", title: "Wiring it together", strands: ["E"], where: "rider", lessons: [
      ["D4.11", "The dependency injection container", "Register services, choose their lifetimes, and find the one that lives too long."],
      ["D4.12", "Logging, options and writing it down", "Log what helps, bind settings to a type, and record why you chose a design."]
    ] },
    { ref: "D5A", track: "D5", title: "Tests that find bugs", strands: ["E"], where: "sandbox", lessons: [
      ["D5.1", "Which test for which risk", "Choose between a unit, an integration and an end-to-end test by what could go wrong."],
      ["D5.2", "Property-based testing", "State a rule that is always true, let the computer try to break it, and shrink what it finds."],
      ["D5.3", "Coverage, and what it misses", "Read a coverage figure, and show a bug that hides under one hundred per cent."],
      ["D5.4", "Mutation testing", "Break the code on purpose, and see which of your tests notice."]
    ] },
    { ref: "D5B", track: "D5", title: "Testing the real thing", strands: ["E"], where: "rider", lessons: [
      ["D5.5", "Mocking with NSubstitute", "Stand in for a dependency in one line, and check only the calls that matter."],
      ["D5.6", "Integration tests with WebApplicationFactory", "Run your whole API in a test, with one part swapped."],
      ["D5.7", "Real databases in tests", "Pick SQLite or a container, and give every test clean data."],
      ["D5.8", "Interface tests, and tests that flake", "Drive a window without a screen, and find why a test fails one time in ten."],
      ["D5.9", "Debugging a hard bug", "Narrow a bug down by halves, with breakpoints that do the waiting."],
      ["D5.10", "Measuring with BenchmarkDotNet and a profiler", "Find the slow part before you change it, and prove the change helped."]
    ] },
    { ref: "D6A", track: "D6", title: "Git with other people", strands: ["E"], where: "rider", lessons: [
      ["D6.1", "History is a graph", "See commits, branches and HEAD for what they are, and read any log."],
      ["D6.2", "Merges and conflicts", "Know why a conflict happens, and settle one without losing either side's work."],
      ["D6.3", "Rebase, and tidy commits", "Replay your work on a newer main, clean it up, and know when never to."],
      ["D6.4", "Undoing, rescuing and finding the bad commit", "Take back a change safely, recover lost work, and halve your way to a bug."],
      ["D6.5", "GitHub flow: issues, pull requests and reviews", "Take a change from an issue to main, and give a review that helps."]
    ] },
    { ref: "D6B", track: "D6", title: "The project around the code", strands: ["E"], where: "rider", lessons: [
      ["D6.6", "Build settings shared by every project", "Tell Debug from Release, and set a rule once for the whole solution."],
      ["D6.7", "Analyzers, .editorconfig and dotnet format", "Let the tools catch slips and settle style, so reviews need not."],
      ["D6.8", "Checks on every push: GitHub Actions", "Build and test each push on a clean machine, and read a failed run."],
      ["D6.9", "Packages and version numbers", "Pack a library, use it elsewhere, and choose the next version honestly."],
      ["D6.10", "Licences and open source", "Say what others may do with your code, check what you may do with theirs, and make a first contribution."]
    ] },
    /* the Python path (docs/code-plan.md §3.6, docs/python-plan.md) */
    { ref: "PY1", track: "PY", title: "Python from C#", strands: ["E"], where: "python", lessons: [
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
    { ref: "PY2", track: "PY", title: "Pythonic code", strands: ["E"], where: "python", lessons: [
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
    { ref: "PA1", track: "PA", title: "Working with data in pandas", strands: ["S"], where: "python", lessons: [
      ["PA1.1", "Series and DataFrames", "Hold a table in one object, and ask it questions."],
      ["PA1.2", "Reading and saving data", "Load a CSV with the right types, and write one back."],
      ["PA1.3", "Selecting and filtering", "Pick the rows and columns you want, by label, position or condition."],
      ["PA1.4", "New columns, text and dates", "Work out new columns from old ones, without a loop."],
      ["PA1.5", "Cleaning a messy table", "Find missing, repeated and wrongly typed values, and decide what to do."],
      ["PA1.6", "Grouping with groupby", "Split a table into groups, and sum up each one."],
      ["PA1.7", "Joining and reshaping", "Put two tables together, and turn long data into wide."],
      ["PA1.8", "Project: your study hours", "Answer questions about a term of study sessions."]
    ] },
    { ref: "PA2", track: "PA", title: "Exploring and showing data", strands: ["S"], where: "python", lessons: [
      ["PA2.1", "Time series", "Total by week, smooth out the noise, and compare with last month."],
      ["PA2.2", "SQL and pandas together", "Query a database from Python, and know which tool should do the work."],
      ["PA2.3", "Choosing an honest chart", "Match the chart to the question, and spot one that misleads."],
      ["PA2.4", "Drawing with matplotlib", "Draw, label and save a chart you would show someone."],
      ["PA2.5", "Many variables with seaborn", "Compare groups side by side with small multiples."],
      ["PA2.6", "Exploring a new dataset", "Work through a table you have never seen, in a sensible order."],
      ["PA2.7", "Project: an open-data report", "Clean, explore and explain a weather record."]
    ] },
    { ref: "PA3", track: "PA", title: "Statistics, and telling the story", strands: ["S", "E"], where: "python", lessons: [
      ["PA3.1", "Samples and uncertainty", "Say how sure you are of an average, with a confidence interval."],
      ["PA3.2", "Testing a difference", "Decide whether two groups really differ, and what a p-value does not say."],
      ["PA3.3", "Counts and fairness", "Check counts against what you expected with a chi-squared test."],
      ["PA3.4", "Correlation and regression", "Measure a relationship, fit a line, and avoid claiming a cause."],
      ["PA3.5", "Project: analyse a million pulls", "Test whether a game's drop rates are what it says they are."],
      ["PA3.6", "A dashboard with Streamlit", "Turn an analysis into a page someone else can use."],
      ["PA3.7", "Telling the story", "Lead with the finding, show the evidence, and say what you don't know."]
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
      CT3: { title: "A RAG study helper", where: "rider", track: "T3" },
      /* capstone 2 again, in Python, on its own cases (docs/python-plan.md) */
      CPY: { title: "The gradebook, in Python", where: "python", track: "PY" },
      /* the machine-learning track's, in the app: NumPy only */
      CPB: { title: "From data to model", where: "python", track: "PB" },
      /* the data-analysis track's, in the app: pandas */
      CPA: { title: "A dashboard of your study data", where: "python", track: "PA" }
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
      { id: "PY", title: "Python for a C# programmer", lessons: 29, strands: ["E"], where: "python", needs: ["U6"],
        taster: "From Program.cs to main.py", about: "Python beside the C# you know: its types, collections and functions, then classes, generators, decorators and type hints, then environments, pytest, notebooks and a first look at NumPy." },
      { id: "PA", title: "Data analysis with Python", lessons: 22, strands: ["S", "E"], where: "python", needs: ["PY3"],
        taster: "Series and DataFrames", about: "Tables in pandas: loading, cleaning, grouping and joining; then charts that tell the truth, the statistics to back a claim, and a dashboard of your own." },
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
    ERRORS: {},   /* js/data/content/code-errors.js */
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
          /* a card with no title of its own is called by its first skill */
          if (k === "CARDS" && !K[k][id].title && (src[id].concepts || []).length) K[k][id].title = (K.CONCEPTS[src[id].concepts[0]] || {}).name || id;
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
