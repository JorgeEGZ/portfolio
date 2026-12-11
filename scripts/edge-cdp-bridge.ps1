# Local audit transport only. No profile or system configuration access.
param([string]$SocketUrl)
$ErrorActionPreference = 'Stop'
$uri = $null
if (-not [Uri]::TryCreate($SocketUrl, [UriKind]::Absolute, [ref]$uri) -or
    $uri.Scheme -ne 'ws' -or $uri.Host -notin @('localhost', '127.0.0.1') -or
    $uri.AbsolutePath -cnotmatch '^/devtools/page/[A-Za-z0-9_-]+$' -or
    $uri.Query -or $uri.Fragment -or $uri.UserInfo) {
  throw 'Only a local DevTools page WebSocket is allowed'
}
$socket = [System.Net.WebSockets.ClientWebSocket]::new()
$socket.ConnectAsync([Uri]$SocketUrl, [Threading.CancellationToken]::None).GetAwaiter().GetResult() | Out-Null
[Console]::WriteLine('READY')
while ($line = [Console]::ReadLine()) {
  $command = $line | ConvertFrom-Json
  $bytes = [Text.Encoding]::UTF8.GetBytes($line)
  $socket.SendAsync([ArraySegment[byte]]::new($bytes), [Net.WebSockets.WebSocketMessageType]::Text, $true, [Threading.CancellationToken]::None).GetAwaiter().GetResult() | Out-Null
  $events = @()
  do {
    $stream = [IO.MemoryStream]::new()
    do {
      $buffer = New-Object byte[] 65536
      $received = $socket.ReceiveAsync([ArraySegment[byte]]::new($buffer), [Threading.CancellationToken]::None).GetAwaiter().GetResult()
      $stream.Write($buffer, 0, $received.Count)
      if ($received.MessageType -eq [Net.WebSockets.WebSocketMessageType]::Close) { exit 0 }
    } until ($received.EndOfMessage)
    $text = [Text.Encoding]::UTF8.GetString($stream.ToArray())
    $stream.Dispose()
    $message = $text | ConvertFrom-Json
    if ($message.id -ne $command.id) { $events += $message }
  } until ($message.id -eq $command.id)
  [Console]::WriteLine((@{response=$message;events=$events} | ConvertTo-Json -Depth 100 -Compress))
}
$socket.Dispose()
