# A tool-calling assistant — brief

An assistant for a homework list. A model may read the list as it likes. It
may ask to add or to delete, and nothing happens until you say yes. It
builds and passes with no network and no key: the models in the tests are
scripted, and `DemoModel` in the command line is a handful of rules.

Given to you: `Homework`, `HomeworkList`, the types in `Types.cs` and
`DemoModel`. Yours: `HomeworkTools`, `AssistantChat` and the command line.
You may turn `AssistantChat` into a class with an ordinary constructor. Its
public members stay as they are.

## Milestones

1. **Tools and their questions.** `HomeworkTools.All` holds three tools, each
   with a description that says what to give it:

   | Tool | Arguments | Kind |
   |---|---|---|
   | `list_homework` | `subject`, which may be left out | reads; any case; id, subject, title and day of each; `There is no homework.` when it finds none |
   | `add_homework` | `subject`, `title`, `due` | an `ApprovalRequiredAIFunction` |
   | `delete_homework` | `id` | an `ApprovalRequiredAIFunction` |

   A change says what it did, with the title. An unknown id or a blank text is
   a `ToolException`, and changes nothing. `Question(call)` writes what the
   person will be asked, with the title, the subject and the day, from the
   call's arguments and the list. When the call makes no sense it throws a
   `ToolException` in its place.
2. **The loop, with a limit.** `AskAsync` keeps the conversation from one
   question to the next, runs reading tools, and gives back the text. It
   calls the model at most `maxTurns` times for one question. The last of
   those calls is offered no tools. When the model still asks for more, the
   text is `AssistantChat.Stopped`, and the next question works as usual.
   When a call to the model fails, the exception reaches the caller and the
   question leaves the history, so that it can be asked again. Cancelling
   gets through too.
3. **Nothing changes without a yes.** A changing tool comes back in `Waiting`
   as a `PendingChange`, made from the library's `ToolApprovalRequestContent`.
   `AnswerAsync(approved)` runs the ids in the set and declines the others.

   | When | The model is told |
   |---|---|
   | the person says no | `The user said no.` |
   | `AskAsync` is called while something waits | `The user moved on.` |
   | `Question` no longer gives the text that was shown | `It has changed since the question.` |
   | `Question` threw a `ToolException` | its message; the person is not asked |

   A reading call beside a changing one runs without a question. With nothing
   waiting, `AnswerAsync` throws an `InvalidOperationException`.

   A change is made **once**. When the model cannot be reached just after a
   yes, the exception reaches the caller. The next question does not run the
   change again, and it tells the model the result.
4. **Errors that the model can read.** Every failed call is answered, and the
   conversation goes on, however many fail in a row:

   | What happened | The result |
   |---|---|
   | no such tool | starts with `Error: `, and has the name |
   | an argument is missing or of the wrong type | starts with `Error: `, and names every argument of the tool |
   | a `ToolException` | `Error: ` and its message |
   | any other exception | `Error: NAME failed.` and nothing of its message |
5. **A log with no private text.** `log` is given a `ToolLogEntry` for each
   thing that happens to one of your tools: `asked`, `approved`, `declined`,
   `ok, 14 characters` (the length of the result) or `failed: IOException`.
   The answers are logged in the order of the questions, before any of them
   runs. `Arguments` holds the names of the arguments that were given **and**
   that the tool has. A model can make up a name, for a
   tool or for an argument, and put your words in it. Those stay out.
6. **The command line, tested and committed.** `src/Assistant.Cli` makes the
   model in one place, as an `IChatClient`, and starts with
   `HomeworkList.Example()`. Each line is a question. For each change that
   waits it prints the question and reads a line: only `yes` is a yes. Then it
   prints the answer. `:log` prints the log so far, one entry a line,
   such as `delete_homework(id): asked`. `:quit` prints `Bye.`
   The validator reads whole lines, so print each question, answer and entry
   on a line of its own, with no prompt such as `> ` in front.

   Also: at least five of your own tests, no compiler warnings, and the work
   committed with Git.

## Three hints

- Put a small `DelegatingChatClient` between `FunctionInvokingChatClient` and
  the model. It sees every call, so it can count them, take the tools away
  from the last, and answer in the model's place after that.
- `FunctionInvoker` is one place for the errors, the log and keeping each
  result. A result that you keep by its `CallId` is what milestone 3 needs
  after a failed call.
- A `ToolApprovalRequestContent` has the call in `ToolCall`. Cast it to a
  `FunctionCallContent` for its name and arguments.
