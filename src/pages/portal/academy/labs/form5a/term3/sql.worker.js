importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');self.onmessage=async e=>{try{const p=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});p.globals.set('records_json',JSON.stringify(e.data.products));p.globals.set('query',e.data.sql);const r=await p.runPythonAsync(`import sqlite3,json
c=sqlite3.connect(':memory:')
c.execute('CREATE TABLE products(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price REAL CHECK(price>=0))')
c.executemany('INSERT INTO products VALUES(:id,:name,:price)',json.loads(records_json))
c.execute('CREATE TABLE categories(id INTEGER PRIMARY KEY,name TEXT NOT NULL)')
c.execute("INSERT INTO categories VALUES(1,'Equipment')")
c.execute('ALTER TABLE products ADD COLUMN category_id INTEGER REFERENCES categories(id) DEFAULT 1')
c.execute('CREATE INDEX product_name_idx ON products(name)')
cur=c.execute(query)
json.dumps({'columns':[d[0] for d in cur.description] if cur.description else [],'rows':cur.fetchmany(200) if cur.description else [],'affected':cur.rowcount},indent=2)`);postMessage(r)}catch(e){postMessage(String(e))}};