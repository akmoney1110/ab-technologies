let runtime;
self.onmessage=async ({data:m})=>{try{
 if(!runtime){importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');runtime=await loadPyodide();}
 const p=runtime;let out=[];p.setStdout({batched:s=>out.push(s)});p.setStderr({batched:s=>out.push(s)});
 const g=p.toPy({source:m.code,tests:m.tests,mode:m.mode,n:m.n,queries:m.queries});
 try{await p.runPythonAsync(`import ast, unittest, io, time, random, json
if mode in (0,1):
    ns={'__name__':'training'}
    exec(compile(source,'application.py','exec'),ns)
    exec(compile(tests,'tests.py','exec'),ns)
    suite=unittest.TestSuite()
    for obj in list(ns.values()):
        if isinstance(obj,type) and issubclass(obj,unittest.TestCase):
            suite.addTests(unittest.defaultTestLoader.loadTestsFromTestCase(obj))
    stream=io.StringIO()
    result=unittest.TextTestRunner(stream=stream,verbosity=2).run(suite)
    print(stream.getvalue())
    print('FTA_RESULT:'+json.dumps({'kind':'tests','total':result.testsRun,'failures':len(result.failures),'errors':len(result.errors),'skipped':len(result.skipped)}))
    print(f'Tests: {result.testsRun} | Failures: {len(result.failures)} | Errors: {len(result.errors)}')
elif mode==2:
    tree=ast.parse(source)
    issues=[]
    for node in ast.walk(tree):
        if isinstance(node,ast.Call) and isinstance(node.func,ast.Name) and node.func.id in ('eval','exec'):
            issues.append((node.lineno,'Review dynamic code execution: '+node.func.id))
        if isinstance(node,(ast.FunctionDef,ast.AsyncFunctionDef)):
            branches=sum(isinstance(x,(ast.If,ast.For,ast.While,ast.Try,ast.BoolOp)) for x in ast.walk(node))
            print(f'{node.name}: approximate branch count {branches}')
            loaded={x.id for x in ast.walk(node) if isinstance(x,ast.Name) and isinstance(x.ctx,ast.Load)}
            for x in ast.walk(node):
                if isinstance(x,ast.Name) and isinstance(x.ctx,ast.Store) and x.id not in loaded:
                    issues.append((x.lineno,'Possibly unused local: '+x.id))
    for line,msg in sorted(set(issues)): print(f'Line {line}: {msg}')
    print(f'{len(set(issues))} heuristic findings (not a complete linter)')
    print('FTA_RESULT:'+json.dumps({'kind':'analysis','issues':sorted(set(issues))}))
else:
    ns={};exec(compile(source,'benchmark.py','exec'),ns)
    data=list(range(n));rng=random.Random(42);targets=[rng.randrange(n*2) for _ in range(queries)]
    expected=sum(t in set(range(n)) for t in []) if False else sum(0<=t<n for t in targets)
    measurements=[]
    for label,fn in [('Student implementation',lambda:ns['lookup'](data,targets)),('Set reference (includes construction)',lambda: sum(t in indexed for t in targets))]:
        start=time.perf_counter();indexed=set(data) if label.startswith('Set') else None
        result=fn();elapsed=(time.perf_counter()-start)*1000
        print(f'{label}: {elapsed:.3f} ms | matches {result} | correct {result==expected}')
        measurements.append({'label':label,'ms':elapsed,'correct':bool(result==expected)})
    print('FTA_RESULT:'+json.dumps({'kind':'benchmark','measurements':measurements,'n':n,'queries':queries}))
`,{globals:g});}finally{g.destroy()}
 self.postMessage({output:out.join('\n')});
}catch(e){self.postMessage({output:String(e)});}};
