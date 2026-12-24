using BenchmarkDotNet.Running;

// Runs the benchmarks you name on the command line: -- --filter '*Name*'
BenchmarkSwitcher.FromAssembly(typeof(Program).Assembly).Run(args);
