using System;
using System.Collections.Generic;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace MossBridge
{
    internal static class NativeMethods
    {
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        internal static extern bool SetDllDirectory(string lpPathName);
    }

    internal static class Xeno
    {
        [DllImport("Xeno.dll", CallingConvention = CallingConvention.StdCall, CharSet = CharSet.Ansi)]
        internal static extern IntPtr GetClients();

        [DllImport("Xeno.dll", CallingConvention = CallingConvention.StdCall, CharSet = CharSet.Ansi)]
        internal static extern void Execute(byte[] script, int[] pids, int count);

        [DllImport("Xeno.dll", CallingConvention = CallingConvention.StdCall)]
        internal static extern void Attach();
    }

    class Program
    {
        static void Main()
        {
            string bridgeDir = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location) ?? ".";
            NativeMethods.SetDllDirectory(bridgeDir);

            string pathEnv = Environment.GetEnvironmentVariable("PATH") ?? "";
            if (!pathEnv.Contains(bridgeDir))
                Environment.SetEnvironmentVariable("PATH", bridgeDir + ";" + pathEnv);

            Console.OutputEncoding = Encoding.UTF8;
            Send(new { ok = true, msg = "bridge ready" });

            var stdin = Console.OpenStandardInput();
            var reader = new StreamReader(stdin, Encoding.UTF8);

            while (true)
            {
                string? line = null;
                try { line = reader.ReadLine(); }
                catch { break; }

                if (line == null) break;
                line = line.Trim();
                if (line.Length == 0) continue;

                object result;
                try
                {
                    var req = JObject.Parse(line);
                    string cmd = req["cmd"]?.ToString() ?? "";
                    JArray? args = req["args"] as JArray;

                    switch (cmd)
                    {
                        case "GetClients": result = HandleGetClients(); break;
                        case "Execute": result = HandleExecute(args); break;
                        case "Attach": result = HandleAttach(); break;
                        default: result = new { error = "Unknown command: " + cmd }; break;
                    }
                }
                catch (JsonException ex) { result = new { error = "JSON parse: " + ex.Message }; }
                catch (Exception ex) { result = new { error = ex.GetType().Name + ": " + ex.Message }; }

                Send(result);
            }
        }

        static void Send(object obj)
        {
            try
            {
                Console.WriteLine(JsonConvert.SerializeObject(obj));
                Console.Out.Flush();
            }
            catch {}
        }

        static object HandleGetClients()
        {
            try
            {
                IntPtr ptr = Xeno.GetClients();
                if (ptr == IntPtr.Zero) return new List<object>();
                string? json = Marshal.PtrToStringAnsi(ptr);
                if (string.IsNullOrEmpty(json)) return new List<object>();
                return JToken.Parse(json);
            }
            catch (DllNotFoundException ex) { return new { error = "Xeno.dll: " + ex.Message }; }
            catch (Exception ex) { return new { error = ex.GetType().Name + ": " + ex.Message }; }
        }

        static object HandleExecute(JArray? args)
        {
            if (args == null || args.Count < 2) return new { error = "Execute requires [script, pids]" };
            string script = args[0]?.ToString() ?? "";
            JArray pidArr = args[1] as JArray ?? new JArray();
            int[] pids = new int[pidArr.Count];
            for (int i = 0; i < pidArr.Count; i++) pids[i] = Convert.ToInt32(pidArr[i]);
            if (pids.Length == 0) return new { error = "No PIDs provided" };
            try
            {
                Xeno.Execute(Encoding.UTF8.GetBytes(script + "\0"), pids, pids.Length);
                return new { ok = true };
            }
            catch (DllNotFoundException ex) { return new { error = "Xeno.dll: " + ex.Message }; }
            catch (Exception ex) { return new { error = ex.GetType().Name + ": " + ex.Message }; }
        }

        static object HandleAttach()
        {
            try { Xeno.Attach(); return new { ok = true }; }
            catch (DllNotFoundException ex) { return new { error = "Xeno.dll: " + ex.Message }; }
            catch (Exception ex) { return new { error = ex.GetType().Name + ": " + ex.Message }; }
        }
    }
}
