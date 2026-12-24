# feed

A folder of packages: `dotnet pack src/DurationText -o feed` writes yours here,
and `nuget.config` tells NuGet to look here too (milestone 4).

A repository does not usually hold its own packages. Here it does, because a
fresh machine, GitHub's included, must be able to build Kitchen without an
account anywhere. So commit what lies here.
