// Python (for Data & Back-end) — topics ordered basic -> intermediate -> advanced.
// Written for a JavaScript / MERN developer learning Python from zero for a data + IoT platform role.
// See CONTENT_GUIDE.md for the topic format.

export default {
  id: 'python',
  title: 'Python (for Data & Back-end)',
  icon: '🐍',
  section: 'ikea',
  description: 'Python from zero for a JavaScript developer, up to the intermediate level a data / IoT platform job expects: core language, generators, decorators, typing, time zones, testing, async, pandas, REST APIs, FastAPI and packaging for Databricks.',
  definitionTitle: 'What is Python?',
  definition: `**Python** is a general-purpose programming language that reads almost like English. It uses **indentation** (spaces at the start of a line) instead of curly braces to group code, and it comes with a huge **standard library** (built-in modules for files, JSON, CSV, dates, HTTP, testing and more).

Like JavaScript, it is **dynamically typed** (a variable can hold any type) and **interpreted** (you run the source file directly, no separate compile step). Unlike JavaScript, it is **not built around an event loop**: normal Python code runs top to bottom and blocks while it waits, and you opt in to async with \`asyncio\` when you need it.

Python is the main language of **data engineering and machine learning**: pandas, PySpark (the Python API for Apache Spark, which Databricks runs), NumPy, scikit-learn and MLflow are all Python. It is also a solid back-end language with frameworks like **FastAPI**, Django and Flask.

**One-line answer:** "Python is a readable, dynamically typed, interpreted language with a huge standard library; it is the default language for data engineering and ML — pandas, PySpark on Databricks, MLflow — and it is also used for back-end APIs with FastAPI."`,
  topics: [
    {
      id: 'python-vs-javascript',
      title: 'Python vs JavaScript: the Mental Map',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'Most JS ideas have a Python twin: object → dict, array → list, null → None, === → ==, try/catch → try/except, npm → pip.',
      what: `You already know JavaScript, so the fastest way into Python is a **translation table**. Most ideas are the same; only the spelling changes.

- **Blocks:** JS uses \`{ }\`. Python uses a colon \`:\` and **indentation** (4 spaces). The indentation is not style — it is the syntax.
- **Variables:** no \`let\`/\`const\`/\`var\`. You just write \`count = 0\`.
- **Comments:** \`# like this\` instead of \`// like this\`.
- **null / undefined → None.** Python has only one "nothing" value.
- **true / false → True / False** (capital letters).
- **&& || ! → and or not.**
- **Array → list** (\`[1, 2, 3]\`). **Object → dict** (\`{"site": "BLR"}\`). Dict keys must be quoted strings (or other values) — \`{site: 1}\` is an error.
- **=== → ==.** Python's \`==\` does **not** do type coercion: \`1 == "1"\` is \`False\`.
- **console.log → print.** **function → def.** **Arrow function → lambda** (one expression only).
- **try/catch → try/except.** **throw → raise.**
- **npm + package.json → pip + requirements.txt / pyproject.toml.**
- **require / import → import.** \`import json\`, \`from datetime import datetime\`.

#### Deeper version
The big differences that bite JS developers:
1. **No implicit type coercion.** \`"5" + 1\` raises a \`TypeError\` instead of giving \`"51"\`. You convert explicitly: \`int("5") + 1\`.
2. **Integers are unlimited.** \`2 ** 100\` is exact. There is a separate \`float\` type (like JS \`number\`) and \`int\` (like a BigInt that is always on). \`7 / 2\` is \`3.5\`; \`7 // 2\` is floor division \`3\`.
3. **Scope is per function, not per block.** A variable created inside an \`if\` or \`for\` is still visible after it (no block scope like \`let\`).
4. **Blocking by default.** \`time.sleep(1)\` really stops the program. Async is opt-in with \`async def\` and \`asyncio\`.
5. **Missing keys are errors.** \`d["x"]\` on a missing key raises \`KeyError\`; JS would return \`undefined\`. Use \`d.get("x")\` to get \`None\` instead.
6. **Strong conventions:** \`snake_case\` for variables and functions, \`PascalCase\` for classes, \`UPPER_CASE\` for constants (PEP 8 is the style guide).`,
      why: `In an interview for a data platform role you will be asked to write Python live. If you think "this is like X in JavaScript", you can write correct code from day one and spend your energy on the real problem — parsing sensor readings, calling an API, building a pipeline. Knowing the differences (no coercion, KeyError, blocking calls, no block scope) prevents the classic beginner bugs.`,
      analogy: `It is like moving from British English to American English. 95% is the same language; a few words change (lift → elevator, null → None), and a few rules are stricter (Python refuses to guess what you meant when you add a string and a number).`,
      code: [
        {
          title: 'The same logic in Python (JS version in comments)',
          lang: 'python',
          code: `# const readings = [{ device: "t-1", value: 21.5 }, ...]
readings = [
    {"device": "t-1", "value": 21.5},
    {"device": "t-2", "value": None},      # null -> None
    {"device": "t-3", "value": 27.0},
]

# function isHot(r) { return r.value !== null && r.value > 25; }
def is_hot(reading):
    return reading["value"] is not None and reading["value"] > 25

# readings.filter(isHot).map(r => r.device)
hot_devices = [r["device"] for r in readings if is_hot(r)]
print(hot_devices)                 # ['t-3']

# for (const [i, r] of readings.entries())
for i, r in enumerate(readings):
    print(i, r["device"], r.get("unit", "C"))   # .get() = safe lookup with a default

print(7 / 2, 7 // 2, 2 ** 10)      # 3.5 3 1024
print(1 == "1")                    # False - no coercion`,
        },
        {
          title: 'No implicit coercion, no undefined',
          lang: 'python',
          code: `try:
    print("5" + 1)                 # JS gives "51"; Python refuses
except TypeError as err:
    print("TypeError:", err)

print(int("5") + 1)                # 6 - convert explicitly
print("5" + str(1))                # 51

config = {"site": "BLR-01"}
try:
    config["timezone"]             # JS: undefined. Python: KeyError
except KeyError as err:
    print("KeyError:", err)
print(config.get("timezone"))      # None`,
        },
      ],
      output: `The first block prints \`['t-3']\` because only device \`t-3\` has a value above 25 (\`t-2\` is skipped safely by the \`is not None\` check). The loop prints each index, device and \`C\` because no reading has a \`unit\` key and \`.get()\` returns the default. Then \`3.5 3 1024\` and \`False\`.

The second block shows that \`"5" + 1\` raises \`TypeError: can only concatenate str (not "int") to str\`, and a missing dict key raises \`KeyError: 'timezone'\` while \`.get()\` returns \`None\`.`,
      questions: [
        {
          q: 'What are the main differences between Python and JavaScript?',
          a: 'Python uses indentation instead of braces, has no implicit type coercion, has unlimited-size integers, uses `None` instead of `null`/`undefined`, raises errors on missing dict keys, has function scope (no block scope), and runs synchronously by default — async is opt-in with `asyncio`.',
        },
        {
          q: 'What is the equivalent of a JS object and an array in Python?',
          a: 'A JS object used as data maps to a `dict`; a JS array maps to a `list`. For fixed records you often use a `tuple`, a `dataclass` or a Pydantic model instead of a plain dict.',
        },
        {
          q: 'What does `7 // 2` return?',
          a: '`3`. `//` is floor division (rounds down). `/` always returns a float: `7 / 2` is `3.5`. `%` is the remainder and `**` is power.',
        },
        {
          q: 'Is Python compiled or interpreted?',
          a: 'Both, technically. CPython (the standard implementation) compiles source to bytecode (`.pyc` files in `__pycache__`) and then interprets that bytecode in a virtual machine. You never run a separate compile step yourself.',
        },
      ],
      spoken: `"Coming from JavaScript, I think of Python as the same ideas with stricter rules. Objects become dicts, arrays become lists, null becomes None, and blocks are defined by indentation instead of braces. The big differences are that Python never coerces types — adding a string and a number is an error — missing dict keys raise KeyError instead of returning undefined, and code is blocking by default, so async is something I opt into with asyncio. Once I keep those in mind, translating JS habits into clean Python is quick."`,
      mistakes: [
        'Writing JS-style dict keys without quotes: `{site: "BLR"}` looks for a variable named `site`. Write `{"site": "BLR"}` or `dict(site="BLR")`.',
        'Using `true`, `false`, `null` — they are `True`, `False`, `None` in Python.',
        'Mixing tabs and spaces or wrong indentation — Python raises `IndentationError`. Use 4 spaces everywhere.',
        'Expecting block scope: a variable assigned inside an `if` or `for` still exists after the block.',
        'Follow-up trap: "Does Python have `++`?" No. `i++` is a syntax error; write `i += 1`.',
      ],
      takeaway: 'Python is JavaScript\'s ideas with stricter rules: indentation, no coercion, None, KeyError, and blocking by default.',
    },
    {
      id: 'running-python-venv-pip',
      title: 'Running Python, venv, pip, pyproject (uv & Poetry)',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'A virtual environment is a per-project node_modules for Python; pip installs packages; pyproject.toml is the package.json.',
      what: `You run a file with \`python3 app.py\`. Typing \`python3\` alone opens the **REPL** (an interactive prompt, like typing \`node\`).

Packages (libraries) are installed with **pip** from **PyPI** (the Python Package Index, Python's npm registry). The problem: by default pip installs into one global place, so two projects that need different versions of pandas clash.

The fix is a **virtual environment** (**venv**): a folder inside your project with its own Python and its own packages. It is the Python version of \`node_modules\`, except you must **activate** it.

- \`python3 -m venv .venv\` — create it.
- \`source .venv/bin/activate\` — activate it (Windows: \`.venv\\Scripts\\activate\`).
- \`pip install requests\` — now installs into \`.venv\` only.
- \`pip freeze > requirements.txt\` — save exact versions (like a lock file).
- \`pip install -r requirements.txt\` — install from that list (like \`npm ci\`).

#### Deeper version
- **pyproject.toml** is the modern standard project file (PEP 621): name, version, Python version, dependencies, and build settings. It replaces \`setup.py\`. It is the closest thing to \`package.json\`.
- **requirements.txt** is just a list of packages — fine for apps and Docker images, but it is not a package definition.
- **uv** (from Astral, written in Rust) is a very fast all-in-one tool: \`uv init\`, \`uv add pandas\` (updates pyproject and \`uv.lock\`), \`uv run app.py\`, and it can even install Python versions. Many teams have moved to it since 2024.
- **Poetry** is an older, popular all-in-one tool with \`poetry add\` and \`poetry.lock\`.
- **pipx** installs command-line tools globally in isolated environments.
- **Version pinning:** apps pin exact versions (\`pandas==2.2.3\`) for reproducible builds; libraries use ranges (\`pandas>=2.0\`) so they don't block their users.
- On Databricks you usually don't create a venv: the cluster runtime ships Python and many libraries; you add extras with \`%pip install\` in a notebook (notebook-scoped), cluster libraries, or by attaching a **wheel** to a job.`,
      why: `Reproducible environments are the base of everything else: your laptop, CI (GitHub Actions / Azure DevOps), the Docker image and the Databricks job must all run the same versions. "It works on my machine" in Python is almost always a missing venv or an unpinned dependency.`,
      analogy: `A virtual environment is like a separate toolbox for each job site. The electrician's box and the plumber's box both have "a wrench", but different sizes. If everyone shared one box, somebody would always take the wrong wrench.`,
      code: [
        {
          title: 'Classic workflow: venv + pip',
          lang: 'bash',
          code: `python3 -m venv .venv              # create an isolated environment
source .venv/bin/activate          # activate it (prompt shows (.venv))
python -m pip install --upgrade pip
pip install requests pandas        # installs into .venv only
pip freeze > requirements.txt      # pin exact versions
deactivate                         # leave the venv

# on another machine / in CI / in a Dockerfile:
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt`,
        },
        {
          title: 'Modern workflow: pyproject.toml + uv',
          lang: 'bash',
          code: `uv init sensor-ingest              # creates pyproject.toml, .python-version, main.py
cd sensor-ingest
uv add httpx pydantic              # adds to pyproject.toml and writes uv.lock
uv add --dev pytest ruff           # dev-only dependencies
uv run python main.py              # runs inside the project's venv (created automatically)
uv run pytest
uv build                           # builds a wheel (.whl) into dist/`,
        },
        {
          title: 'A minimal pyproject.toml',
          lang: 'ini',
          code: `[project]
name = "sensor-ingest"
version = "0.1.0"
requires-python = ">=3.10"
dependencies = [
    "httpx>=0.27",
    "pydantic>=2.6",
]

[project.scripts]
sensor-ingest = "sensor_ingest.main:run"   # creates a CLI command

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"`,
        },
      ],
      output: `After \`source .venv/bin/activate\`, \`python\` and \`pip\` point into \`.venv\`, so installs don't touch the system Python. \`pip freeze\` writes lines like \`requests==2.32.3\` that another machine can install exactly.

With uv, \`uv add\` updates both \`pyproject.toml\` (what you asked for) and \`uv.lock\` (the exact resolved versions, like \`package-lock.json\`). \`uv run\` makes sure the environment matches the lock file before running. \`uv build\` produces a wheel you could attach to a Databricks job.`,
      questions: [
        {
          q: 'What is a virtual environment and why do you need one?',
          a: 'A folder with its own Python interpreter and installed packages, isolated per project. It stops version conflicts between projects and makes installs reproducible — the Python version of `node_modules`.',
        },
        {
          q: 'requirements.txt vs pyproject.toml?',
          a: '`requirements.txt` is just a list of packages to install. `pyproject.toml` is the standard project definition: metadata, dependencies, entry points and build system. Packages and modern apps use pyproject; requirements files are still common for Docker images and simple apps.',
        },
        {
          q: 'Why run `python -m pip` instead of `pip`?',
          a: 'It guarantees that pip belongs to the same Python you are running. With several Pythons installed, a bare `pip` might install into a different one.',
        },
        {
          q: 'What are uv and Poetry?',
          a: 'All-in-one project managers: they manage the venv, add dependencies to pyproject.toml, and write a lock file. uv is newer and much faster (written in Rust) and can also install Python itself.',
        },
      ],
      spoken: `"I always work in a virtual environment per project — it's like node_modules for Python, so versions don't clash. For simple apps I use venv and pip with a pinned requirements file. For newer projects I use pyproject.toml as the single project file and uv to manage dependencies and the lock file, which is very fast and works well in CI. For Databricks I package shared code as a wheel and attach it to the job, and use percent-pip in notebooks only for quick experiments."`,
      mistakes: [
        'Installing packages globally with `sudo pip install` — it can break the system Python. Use a venv (newer systems block this with an "externally managed environment" error).',
        'Committing the `.venv` folder to git. Add it to `.gitignore`, just like `node_modules`.',
        'Not pinning versions in an app: a new pandas release can silently change behaviour in production.',
        'Forgetting to activate the venv and wondering why `import requests` fails.',
        'Follow-up trap: "What is a wheel?" A pre-built package file (`.whl`, really a zip) that pip installs without running a build step. See the packaging topic.',
      ],
      takeaway: 'One venv per project, dependencies declared in pyproject.toml (or requirements.txt), versions pinned with a lock file — uv makes it fast.',
    },
    {
      id: 'variables-types-mutability',
      title: 'Variables, Types, Mutability & None',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Variables are name tags on objects; some objects can change (list, dict, set) and some cannot (int, str, tuple).',
      what: `A **variable** in Python is a **name tag** stuck on an object. \`x = 5\` makes an \`int\` object \`5\` and sticks the name \`x\` on it. There is no declaration keyword.

The basic built-in types:
- \`int\` (whole numbers, any size), \`float\` (decimals), \`bool\` (\`True\`/\`False\`), \`str\` (text), \`None\` (nothing).
- Collections: \`list\`, \`tuple\`, \`dict\`, \`set\`.

Use \`type(x)\` to see a type and \`isinstance(x, int)\` to check one.

**Mutable** means "can be changed in place". **Immutable** means "can never change; any change makes a new object".
- Immutable: \`int\`, \`float\`, \`bool\`, \`str\`, \`tuple\`, \`frozenset\`, \`None\`.
- Mutable: \`list\`, \`dict\`, \`set\`, and most objects you create from classes.

#### Deeper version
Assignment **never copies**. \`b = a\` sticks a second name tag on the same object. If the object is mutable, a change through \`b\` is visible through \`a\` — exactly like JS objects and arrays.

Python passes arguments by **object reference** (sometimes called "call by sharing"): the function gets a new name for the same object. It can mutate a list you pass in, but re-assigning the parameter inside the function does not affect the caller.

Copies: \`a.copy()\`, \`list(a)\` or \`a[:]\` make a **shallow copy** (new outer list, same inner objects). \`copy.deepcopy(a)\` copies all the way down.

**None** is a single object (a singleton). Check it with \`is None\`, not \`== None\`. Functions that don't \`return\` anything return \`None\`.

Only immutable (more exactly, **hashable**) objects can be dict keys or set members — that is why you can use a tuple \`(site_id, device_id)\` as a key but not a list.`,
      why: `Most "why did my data change?" bugs come from two names pointing at one mutable object — for example a default config dict shared by every sensor, or a list of readings mutated inside a helper. Understanding name tags vs objects also explains the mutable-default-argument trap and the \`[[0]*3]*3\` gotcha that interviewers love.`,
      analogy: `Objects are boxes in a warehouse; variables are sticky labels. Two labels can be on the same box. If the box is a sealed crate (immutable), "changing" it means building a new crate and moving the label. If it is an open bin (mutable), anyone holding a label can drop things in, and everyone sees it.`,
      code: [
        {
          title: 'Name tags and mutability',
          lang: 'python',
          code: `a = [21.5, 22.0]
b = a                 # same list, two names
b.append(23.1)
print(a)              # [21.5, 22.0, 23.1]  <- a changed too
print(a is b)         # True: same object

s = "temp"
t = s
t += "_c"             # strings are immutable: += builds a NEW string
print(s, t)           # temp temp_c

c = a.copy()          # shallow copy: a new list
c.append(99)
print(len(a), len(c)) # 3 4

print(type(3), type(3.0), type("3"), type(None))
print(isinstance(True, int))   # True - bool is a subclass of int`,
        },
        {
          title: 'Functions receive references',
          lang: 'python',
          code: `import copy

def add_reading(readings, value):
    readings.append(value)      # mutates the caller's list

def reset(readings):
    readings = []               # only rebinds the local name

data = [1.0]
add_reading(data, 2.0)
reset(data)
print(data)                     # [1.0, 2.0]

nested = {"site": "BLR", "devices": ["t-1"]}
shallow = nested.copy()
deep = copy.deepcopy(nested)
nested["devices"].append("t-2")
print(shallow["devices"])       # ['t-1', 't-2']  inner list is shared
print(deep["devices"])          # ['t-1']         fully independent`,
        },
      ],
      output: `Appending through \`b\` changes \`a\` because both names point to the same list. \`t += "_c"\` creates a new string, so \`s\` stays \`temp\`. The copy \`c\` is independent at the top level, so the lengths are \`3 4\`. The types print as \`<class 'int'> <class 'float'> <class 'str'> <class 'NoneType'>\`, and \`True\` is an \`int\`.

In the second block \`add_reading\` mutates the shared list, but \`reset\` only rebinds its own local name, so \`data\` is \`[1.0, 2.0]\`. The shallow copy shares the inner \`devices\` list, so it sees \`t-2\`; the deep copy does not.`,
      questions: [
        {
          q: 'Which Python types are mutable and which are immutable?',
          a: 'Immutable: int, float, bool, str, tuple, frozenset, bytes, None. Mutable: list, dict, set, bytearray and most class instances.',
        },
        {
          q: 'Is Python pass-by-value or pass-by-reference?',
          a: 'Neither exactly — it is pass-by-object-reference. The function gets a new name bound to the same object. Mutating a mutable argument affects the caller; rebinding the parameter does not.',
        },
        {
          q: 'What is the difference between a shallow and a deep copy?',
          a: 'A shallow copy (`list.copy()`, `dict.copy()`, slicing) creates a new outer container but shares the inner objects. `copy.deepcopy()` recursively copies everything, so nested lists and dicts are independent.',
        },
        {
          q: 'Why can a tuple be a dict key but a list cannot?',
          a: 'Dict keys must be hashable — their hash must never change. Lists are mutable, so they are unhashable. A tuple of immutable items is hashable, e.g. `{(site, device): reading}`.',
        },
      ],
      spoken: `"In Python, a variable is just a name pointing at an object; assignment never copies. Some objects are immutable — ints, strings, tuples — so any change creates a new object. Others like lists, dicts and sets are mutable and can change in place, which means two names on the same list both see the change. Functions receive references to the same objects, so a helper can mutate my list. When I need independence I use copy for one level or deepcopy for nested data, and I check for None with 'is None'."`,
      mistakes: [
        'Assuming `b = a` copies a list or dict. It does not; use `.copy()` or `copy.deepcopy()`.',
        'Using a shallow copy on nested data and being surprised that inner lists are still shared.',
        'Comparing to None with `==`. Use `is None` / `is not None`.',
        'Thinking a tuple is always fully immutable: a tuple holding a list can still have that list changed — and then it is no longer hashable.',
        'Follow-up trap: "What does `x += 1` do to an int?" It creates a new int object and rebinds `x`; the old object is untouched.',
      ],
      takeaway: 'Variables are labels, assignment shares objects, and only mutable objects (list, dict, set) can change under your feet.',
    },
    {
      id: 'strings-fstrings',
      title: 'Strings & f-strings',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'Strings are immutable text; f"..." strings are Python\'s template literals, with built-in number and date formatting.',
      what: `A **string** (\`str\`) is text in single or double quotes: \`'BLR'\` or \`"BLR"\` — both are the same. Triple quotes \`"""..."""\` allow multi-line text. Strings are **immutable**: methods return new strings.

An **f-string** is a string with an \`f\` in front. Anything inside \`{ }\` is evaluated, like the JS template literal \`\${x}\`:

\`f"Device {device_id} reads {value} C"\`

Common methods: \`.lower()\`, \`.upper()\`, \`.strip()\` (trim), \`.split(",")\`, \`", ".join(items)\`, \`.replace(a, b)\`, \`.startswith("t-")\`, \`.endswith(".csv")\`, \`"x" in s\` (contains), \`len(s)\`.

#### Deeper version
- **Format spec** after a colon: \`{value:.2f}\` (2 decimals), \`{n:,}\` (thousands separator), \`{n:05d}\` (pad with zeros), \`{name:<10}\` (left-align in 10 chars), \`{ratio:.1%}\` (percent), \`{ts:%Y-%m-%d %H:%M}\` (datetime format).
- **Debug form:** \`f"{value=}"\` prints \`value=21.5\` (Python 3.8+).
- **Raw strings** \`r"C:\\data\\new"\` don't treat backslashes as escapes — use them for regex and Windows paths.
- **Bytes vs str:** \`str\` is Unicode text; \`bytes\` is raw data (\`b"..."\`). Convert with \`.encode("utf-8")\` and \`.decode("utf-8")\`. MQTT payloads and HTTP bodies often arrive as bytes.
- **Building big strings in a loop** with \`+=\` creates many temporary strings; collect parts in a list and \`"".join(parts)\` once.
- **Never build SQL with f-strings** from user input — use query parameters to avoid SQL injection.
- Strings are sequences: you can index \`s[0]\`, slice \`s[-3:]\` and loop over characters.`,
      why: `Data work is full of text: parsing CSV lines, cleaning device IDs (\`" T-01 "\` → \`"t-01"\`), building log messages, file names with dates, and topic names like \`site/BLR-01/floor/3/temp\`. f-strings with format specs make readable output in one line.`,
      analogy: `An f-string is a form letter with blanks: "Dear {name}, your meter {id} used {kwh:.1f} kWh." Python fills in each blank and can even format the numbers for you.`,
      code: [
        {
          title: 'Cleaning and formatting sensor text',
          lang: 'python',
          code: `from datetime import datetime, timezone

raw = "  BLR-01 , T-07 , 21.456  "
site, device, value = [part.strip() for part in raw.split(",")]
device = device.lower()
value = float(value)

print(f"{site}/{device}: {value:.1f} C")          # BLR-01/t-07: 21.5 C
print(f"{value=}")                               # value=21.456
print(f"{1234567:,} kWh | {0.873:.1%} occupied") # 1,234,567 kWh | 87.3% occupied
print(f"[{device:<8}] [{7:03d}]")                # [t-07    ] [007]

ts = datetime(2026, 3, 1, 9, 30, tzinfo=timezone.utc)
print(f"readings_{ts:%Y%m%d_%H%M}.json")         # readings_20260301_0930.json

topic = "/".join(["site", site, "floor", "3", "temp"])
print(topic, topic.startswith("site/"), "floor" in topic)`,
        },
        {
          title: 'Bytes, raw strings and join',
          lang: 'python',
          code: `payload = b'{"temp": 21.5}'          # e.g. an MQTT message body (bytes)
text = payload.decode("utf-8")
print(type(payload).__name__, type(text).__name__, text)

path = r"C:\\data\\new"                # raw string: backslashes kept as-is
print(path, len(path))

parts = []
for i in range(3):
    parts.append(f"t-{i}")
print(",".join(parts))                # t-0,t-1,t-2
print("t-07"[-2:], "t-07".upper(), "t-07".replace("-", "_"))`,
        },
      ],
      output: `The first block cleans the raw line into \`BLR-01\`, \`t-07\` and \`21.456\`, then prints \`BLR-01/t-07: 21.5 C\`, \`value=21.456\`, \`1,234,567 kWh | 87.3% occupied\`, \`[t-07    ] [007]\`, \`readings_20260301_0930.json\` and finally \`site/BLR-01/floor/3/temp True True\`.

The second block prints \`bytes str {"temp": 21.5}\`, then \`C:\\data\\new 11\` (the raw string keeps both backslashes), then \`t-0,t-1,t-2\`, and \`07 T-07 t_07\`.`,
      questions: [
        {
          q: 'What is an f-string?',
          a: 'A string literal prefixed with `f` where expressions in `{}` are evaluated at runtime — Python\'s template literal. It also supports format specs, e.g. `f"{value:.2f}"`.',
        },
        {
          q: 'Why are Python strings immutable, and what does that mean for performance?',
          a: 'Immutability makes strings hashable (usable as dict keys) and safe to share. Every "change" makes a new string, so building a big string with `+=` in a loop is wasteful; collect parts and use `"".join(parts)`.',
        },
        {
          q: 'What is the difference between str and bytes?',
          a: '`str` is Unicode text; `bytes` is a sequence of raw 0–255 values. Network and file data often arrive as bytes and must be decoded (`.decode("utf-8")`) before string processing.',
        },
        {
          q: 'How do you format a float to 2 decimal places?',
          a: '`f"{x:.2f}"`. For rounding the number itself use `round(x, 2)` — note Python uses banker\'s rounding for exact halves, e.g. `round(2.5)` is `2`.',
        },
      ],
      spoken: `"Python strings are immutable Unicode text, and f-strings are the equivalent of JavaScript template literals — I put expressions in braces and can add a format spec, like colon dot 2f for two decimals or a percent format. For data cleaning I use strip, lower, split and join a lot. When I get bytes from MQTT or HTTP I decode them as UTF-8 first. And I never build SQL with f-strings from input — I use parameterised queries instead."`,
      mistakes: [
        'Forgetting the `f` prefix: `"Value {x}"` prints the braces literally.',
        'Building SQL or shell commands with f-strings from user input — injection risk. Use parameters.',
        'Comparing device IDs without normalising case or whitespace (`"T-07 " != "t-07"`).',
        'Treating bytes as str: `b"abc" + "d"` raises `TypeError`. Decode first.',
        'Follow-up trap: "What does `round(2.5)` return?" `2` — Python rounds halves to the nearest even number (banker\'s rounding).',
      ],
      takeaway: 'Strings are immutable; f-strings with format specs (`{x:.2f}`, `{ts:%Y-%m-%d}`) are the everyday way to build text.',
    },
    {
      id: 'lists-tuples-slicing',
      title: 'Lists, Tuples & Slicing',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'A list is a changeable array; a tuple is a fixed, read-only record; slicing [start:stop:step] cuts any sequence.',
      what: `A **list** is an ordered, changeable collection — Python's array: \`temps = [21.5, 22.0, 23.1]\`.
- Add: \`.append(x)\`, \`.extend([...])\`, \`.insert(i, x)\`.
- Remove: \`.pop()\` (last), \`.pop(i)\`, \`.remove(value)\`, \`del temps[0]\`.
- Other: \`len(temps)\`, \`x in temps\`, \`.sort()\` (in place), \`sorted(temps)\` (new list), \`.reverse()\`, \`.index(x)\`, \`.count(x)\`.

A **tuple** is like a list but **immutable** (cannot change after creation): \`point = (12.97, 77.59)\`. Use tuples for fixed records — a coordinate, a \`(site, device)\` key, or several return values.

**Indexing:** \`temps[0]\` is the first item and \`temps[-1]\` the **last** (negative indexes count from the end — no \`temps[temps.length - 1]\` needed).

**Slicing:** \`seq[start:stop:step]\` returns a **new** sequence from \`start\` up to (not including) \`stop\`.
- \`temps[1:3]\` → items 1 and 2.
- \`temps[:2]\` → first two. \`temps[-3:]\` → last three.
- \`temps[::2]\` → every second item. \`temps[::-1]\` → reversed copy.

#### Deeper version
- **Unpacking:** \`lat, lon = point\`; \`first, *rest = temps\`; swap with \`a, b = b, a\`.
- Slices never raise \`IndexError\`: \`temps[10:20]\` is just \`[]\`. Plain indexing out of range does raise.
- \`temps[:]\` is a shallow copy. Slice **assignment** changes a list in place: \`temps[0:2] = [0, 0]\`.
- Lists are dynamic arrays: append and index are O(1), but \`insert(0, x)\` and \`pop(0)\` are O(n) because everything shifts. For a queue use \`collections.deque\`.
- \`x in list\` is O(n) (a scan); for many lookups convert to a \`set\`.
- \`sorted(readings, key=lambda r: r["ts"])\` sorts by a field; sorting is **stable** (equal keys keep their order).
- **namedtuple** / \`typing.NamedTuple\` give tuples field names: \`p.lat\` instead of \`p[0]\`.
- Tuples are slightly smaller and faster than lists and, if their items are hashable, can be dict keys and set members.`,
      why: `Lists are the everyday container for batches of readings, rows from an API page, or file names to process. Tuples make keys and fixed records safe from accidental changes. Slicing is the one-liner for "last 10 readings", "first page", "every other sample" and batching.`,
      analogy: `A list is a whiteboard list you can add to and erase. A tuple is a printed label — once printed, it does not change. Slicing is taking a photocopy of some rows of the whiteboard: the original stays untouched.`,
      code: [
        {
          title: 'Lists, indexing and slicing',
          lang: 'python',
          code: `temps = [20.1, 20.4, 21.0, 22.3, 23.8, 24.0]

print(temps[0], temps[-1])     # 20.1 24.0
print(temps[1:3])              # [20.4, 21.0]
print(temps[-3:])              # last 3: [22.3, 23.8, 24.0]
print(temps[::2])              # every 2nd: [20.1, 21.0, 23.8]
print(temps[::-1][:2])         # reversed, first two: [24.0, 23.8]
print(temps[10:20])            # [] - slices never raise

temps.append(24.5)
temps.extend([24.9, 25.2])
last = temps.pop()
print(len(temps), last)        # 8 25.2

batch_size = 3
batches = [temps[i:i + batch_size] for i in range(0, len(temps), batch_size)]
print(batches)                 # 3 batches: 3 + 3 + 2 items`,
        },
        {
          title: 'Tuples, unpacking and sorting',
          lang: 'python',
          code: `from typing import NamedTuple

location = ("BLR-01", 3)             # (site, floor) - fixed record
site, floor = location               # unpacking
print(site, floor)

first, *middle, last = [1, 2, 3, 4, 5]
print(first, middle, last)           # 1 [2, 3, 4] 5

def min_max(values):
    return min(values), max(values)  # returns ONE tuple

low, high = min_max([21.0, 19.5, 23.2])
print(low, high)                     # 19.5 23.2

class Reading(NamedTuple):
    device: str
    value: float

rows = [Reading("t-2", 22.0), Reading("t-1", 25.5), Reading("t-3", 19.0)]
print(sorted(rows, key=lambda r: r.value)[0].device)   # t-3 (lowest)
print(max(rows, key=lambda r: r.value))                # Reading(device='t-1', value=25.5)

try:
    location[0] = "AMS-02"
except TypeError as err:
    print("TypeError:", err)`,
        },
      ],
      output: `Block 1: \`20.1 24.0\`, \`[20.4, 21.0]\`, \`[22.3, 23.8, 24.0]\`, \`[20.1, 21.0, 23.8]\`, \`[24.0, 23.8]\`, \`[]\`. After appending three values and popping one, the list has 8 items and \`last\` is \`25.2\`. The batching line cuts the 8 items into \`[[20.1, 20.4, 21.0], [22.3, 23.8, 24.0], [24.5, 24.9]]\`.

Block 2: \`BLR-01 3\`, then \`1 [2, 3, 4] 5\`, then \`19.5 23.2\` (the function returned one tuple that we unpacked). Sorting by value puts \`t-3\` first, and \`max\` returns the whole named tuple for \`t-1\`. Assigning into the tuple raises \`TypeError: 'tuple' object does not support item assignment\`.`,
      questions: [
        {
          q: 'What is the difference between a list and a tuple?',
          a: 'A list is mutable and used for collections that grow or change. A tuple is immutable, slightly lighter, and used for fixed records and multiple return values; a tuple of hashable items can be a dict key or set member.',
        },
        {
          q: 'What does `nums[::-1]` do?',
          a: 'It returns a reversed copy using a slice with step -1. The original list is unchanged (unlike `nums.reverse()`, which reverses in place and returns `None`).',
        },
        {
          q: 'sort() vs sorted()?',
          a: '`list.sort()` sorts in place and returns `None`; `sorted(iterable)` returns a new list and works on any iterable. Both accept `key=` and `reverse=True`, and both are stable.',
        },
        {
          q: 'Why is `list.pop(0)` slow, and what do you use instead?',
          a: 'A list is a dynamic array, so removing the first element shifts every other element: O(n). Use `collections.deque`, whose `popleft()` is O(1).',
        },
      ],
      spoken: `"A list is Python's array — ordered and mutable — and a tuple is the immutable version I use for fixed records like a site and device pair, or for returning several values from a function. Negative indexes count from the end, so minus one is the last item, and slicing with start, stop and step gives me a new list, for example the last ten readings or every other sample. Slices never go out of range. For a queue I'd use deque instead of popping from the front of a list."`,
      mistakes: [
        'Writing `x = temps.sort()` — `sort()` returns `None`. Use `sorted(temps)` if you need the result.',
        'Forgetting the comma in a one-item tuple: `(5)` is just `5`; `(5,)` is a tuple.',
        'Expecting `stop` to be included in a slice — it never is: `temps[0:2]` has two items.',
        'Using `list.pop(0)` in a loop over a big queue — O(n) each time. Use `deque`.',
        'Follow-up trap: "Does slicing copy?" Yes, a shallow copy for lists and tuples (unlike NumPy arrays, where slices are views).',
      ],
      takeaway: 'Lists change, tuples do not; negative indexes and `[start:stop:step]` slices make "last N" and batching one-liners.',
    },
    {
      id: 'dicts-sets',
      title: 'Dicts & Sets (and Which Collection When)',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'A dict maps keys to values (like a JS object/Map); a set holds unique items with O(1) membership checks.',
      what: `A **dict** (dictionary) stores **key → value** pairs, like a JS object or \`Map\`:
\`reading = {"device": "t-07", "value": 21.5}\`

- Read: \`reading["value"]\` (KeyError if missing) or \`reading.get("unit", "C")\` (default if missing).
- Write: \`reading["unit"] = "C"\`. Delete: \`del reading["unit"]\` or \`reading.pop("unit", None)\`.
- Loop: \`for key, value in reading.items():\`. Also \`.keys()\` and \`.values()\`.
- Check a key: \`"value" in reading\`.
- Dicts **keep insertion order** (guaranteed since Python 3.7).

A **set** is an unordered collection of **unique** items: \`seen = {"t-01", "t-02"}\`. Adding a duplicate does nothing. \`x in seen\` is very fast. Empty set is \`set()\` — \`{}\` is an empty **dict**.

**Which one when?**
- **list** — ordered items, duplicates allowed (a batch of readings).
- **tuple** — fixed record or composite key.
- **dict** — look things up by key (device id → latest reading, config).
- **set** — uniqueness and fast "have I seen this?" (deduplicating message ids).

#### Deeper version
- Dicts and sets are **hash tables**: lookup, insert and delete are O(1) on average. Keys and set items must be **hashable** (str, int, tuple of immutables — not list or dict).
- **Merge:** \`{**defaults, **overrides}\` or \`defaults | overrides\` (3.9+); later keys win.
- **setdefault / defaultdict:** \`groups.setdefault(site, []).append(r)\`, or \`collections.defaultdict(list)\` to auto-create missing values. \`collections.Counter\` counts things.
- **Set algebra:** \`a | b\` (union), \`a & b\` (intersection), \`a - b\` (difference), \`a ^ b\` (in exactly one). Great for "which devices stopped reporting?" = \`expected - seen\`.
- Changing a dict's size while iterating it raises \`RuntimeError\`; loop over \`list(d.items())\` if you must delete.
- \`dict.keys()\` returns a live **view**, not a copy.
- \`frozenset\` is an immutable set (hashable, can be a dict key).`,
      why: `Dicts are everywhere in data and back-end code: JSON objects from APIs become dicts, configs are dicts, and "group readings by device" is a dict of lists. Sets give constant-time dedup — critical when an IoT pipeline receives the same MQTT message twice (at-least-once delivery) and you must ignore repeats.`,
      analogy: `A dict is a phone book: look up a name, get the number instantly. A set is a guest list at the door: it only cares whether a name is on it, and writing the same name twice doesn't add a second guest.`,
      code: [
        {
          title: 'Grouping and latest-value-per-device with dicts',
          lang: 'python',
          code: `from collections import defaultdict

readings = [
    {"device": "t-1", "ts": 1, "value": 21.0},
    {"device": "t-2", "ts": 1, "value": 19.5},
    {"device": "t-1", "ts": 2, "value": 21.4},
    {"device": "t-2", "ts": 3, "value": 19.9},
]

latest = {}
for r in readings:                                # device -> newest reading
    current = latest.get(r["device"])
    if current is None or r["ts"] > current["ts"]:
        latest[r["device"]] = r
print({d: r["value"] for d, r in latest.items()}) # {'t-1': 21.4, 't-2': 19.9}

by_device = defaultdict(list)                     # missing key -> new []
for r in readings:
    by_device[r["device"]].append(r["value"])
print(dict(by_device))

defaults = {"unit": "C", "interval_s": 60}
override = {"interval_s": 15}
print({**defaults, **override})                   # later wins
print("unit" in defaults, defaults.get("site", "unknown"))`,
        },
        {
          title: 'Sets: dedupe and "who went silent?"',
          lang: 'python',
          code: `message_ids = ["m1", "m2", "m1", "m3", "m2"]   # MQTT can redeliver
seen = set()
unique = []
for mid in message_ids:
    if mid in seen:            # O(1) membership check
        continue
    seen.add(mid)
    unique.append(mid)
print(unique)                  # ['m1', 'm2', 'm3'] - order kept

expected = {"t-1", "t-2", "t-3", "t-4"}
reported = {"t-1", "t-3"}
print(sorted(expected - reported))       # silent devices: ['t-2', 't-4']
print(expected & reported == reported)   # True
print(type({}).__name__, type(set()).__name__)   # dict set`,
        },
      ],
      output: `Block 1 keeps the newest reading per device, so it prints \`{'t-1': 21.4, 't-2': 19.9}\`. The defaultdict groups values: \`{'t-1': [21.0, 21.4], 't-2': [19.5, 19.9]}\`. The merge prints \`{'unit': 'C', 'interval_s': 15}\` because the override wins, then \`True unknown\`.

Block 2 skips the repeated message ids and prints \`['m1', 'm2', 'm3']\`. The set difference shows the devices that did not report: \`['t-2', 't-4']\`. Finally it shows that \`{}\` is a dict, not a set.`,
      questions: [
        {
          q: 'How is a Python dict implemented and what is the lookup complexity?',
          a: 'As a hash table. Average O(1) for get, set and delete; worst case O(n) with many hash collisions. Since 3.7, dicts preserve insertion order.',
        },
        {
          q: 'What can be a dict key?',
          a: 'Any hashable object: str, int, float, bool, None, tuples of hashable items, frozenset, and class instances (by identity unless `__hash__` is customised). Lists, dicts and sets cannot.',
        },
        {
          q: '`d["k"]` vs `d.get("k")`?',
          a: '`d["k"]` raises `KeyError` if the key is missing — good when the key must exist. `d.get("k", default)` returns `None` or the default — good for optional fields.',
        },
        {
          q: 'How do you remove duplicates from a list while keeping order?',
          a: '`list(dict.fromkeys(items))` — dict keys are unique and keep insertion order. `list(set(items))` also removes duplicates but loses the order.',
        },
      ],
      spoken: `"A dict is a hash map from keys to values — the Python version of a JS object or Map — with average constant-time lookups, and it keeps insertion order. I use get with a default for optional keys and defaultdict when grouping. A set holds unique hashable items with constant-time membership, which I use to dedupe message ids in IoT pipelines and to do set maths, like expected devices minus devices that reported, to find sensors that went silent. Lists are for ordered batches and tuples for fixed records or composite keys."`,
      mistakes: [
        'Writing `{}` for an empty set — it is an empty dict. Use `set()`.',
        'Deleting keys while looping over the same dict → `RuntimeError: dictionary changed size during iteration`.',
        'Using `x in big_list` inside a loop (O(n·m)). Convert the list to a set once.',
        'Using `list(set(items))` to dedupe when order matters — sets have no order.',
        'Follow-up trap: "Are dicts ordered?" Yes, by insertion, guaranteed since 3.7 (an implementation detail in 3.6). Sets are not ordered.',
      ],
      takeaway: 'Dict = key lookup, set = uniqueness, both O(1) hash tables; pick list for order, tuple for fixed records.',
    },
    {
      id: 'control-flow-loops',
      title: 'Control Flow: if, for, while, range, enumerate, zip',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'Python loops go over items directly (like for...of); range, enumerate and zip replace index juggling.',
      what: `**if / elif / else** — \`elif\` is "else if". Conditions need no brackets.

**for** loops always go over the **items** of something (like JS \`for...of\`):
\`for device in devices:\`

- Need numbers? \`for i in range(5)\` gives 0..4. \`range(start, stop, step)\` works like slicing.
- Need index **and** item? \`for i, device in enumerate(devices):\`.
- Need two lists side by side? \`for ts, value in zip(timestamps, values):\`.
- Looping a dict: \`for key, value in d.items():\`.

**while** loops run while a condition is true. **break** stops a loop, **continue** skips to the next round. **pass** is "do nothing" (an empty block).

**Ternary:** \`label = "hot" if temp > 25 else "ok"\` (JS: \`temp > 25 ? "hot" : "ok"\`).

#### Deeper version
- **for ... else:** the \`else\` block runs only if the loop finished **without** \`break\`. Handy for "search, and if not found...".
- **match / case** (Python 3.10+) is structural pattern matching — a much smarter \`switch\` that can match shapes of dicts and tuples. Older Pythons use \`if/elif\`.
- **Walrus operator** \`:=\` (3.8+) assigns inside an expression: \`while (chunk := f.read(1024)):\`.
- \`zip\` stops at the shortest input; pass \`strict=True\` (3.10+) to raise if lengths differ — good for catching misaligned data.
- \`any()\` / \`all()\` with a generator replace many loops: \`any(r > 30 for r in temps)\`.
- \`range\` is lazy: \`range(10**9)\` uses no memory until you loop.`,
      why: `Every pipeline is loops and conditions: walk rows, skip bad readings, stop at the end of pagination, classify values into bands. The Python idioms (enumerate, zip, any/all, for-else) make this code shorter and remove off-by-one index bugs.`,
      analogy: `A Python \`for\` loop is a conveyor belt: items arrive one at a time and you handle each. \`enumerate\` stamps a number on each item; \`zip\` puts two belts side by side so you take one item from each.`,
      code: [
        {
          title: 'Loops the Python way',
          lang: 'python',
          code: `devices = ["t-1", "t-2", "t-3"]
values = [21.0, 26.5, None]

for i, (device, value) in enumerate(zip(devices, values), start=1):
    if value is None:
        print(i, device, "no data")
        continue                       # skip to next item
    label = "hot" if value > 25 else "ok"
    print(i, device, value, label)

print(any(v is not None and v > 25 for v in values))   # True
print(list(range(0, 10, 3)))                           # [0, 3, 6, 9]

# for ... else: else runs only if we did NOT break
for d in devices:
    if d == "t-9":
        print("found")
        break
else:
    print("t-9 not found")

retries = 0
while retries < 3:
    retries += 1
print("retries:", retries)`,
        },
        {
          title: 'match/case (Python 3.10+) on a message shape',
          lang: 'python',
          code: `def handle(msg: dict) -> str:
    match msg:
        case {"type": "reading", "value": float() | int() as v} if v > 40:
            return f"ALERT {v}"
        case {"type": "reading", "value": v}:
            return f"reading {v}"
        case {"type": "heartbeat"}:
            return "alive"
        case _:
            return "unknown"

print(handle({"type": "reading", "value": 45.0}))   # ALERT 45.0
print(handle({"type": "reading", "value": 21}))     # reading 21
print(handle({"type": "heartbeat", "device": "t-1"}))
print(handle({"oops": 1}))`,
        },
      ],
      output: `Block 1 prints \`1 t-1 21.0 ok\`, \`2 t-2 26.5 hot\`, \`3 t-3 no data\`, then \`True\` (one value is over 25), \`[0, 3, 6, 9]\`, \`t-9 not found\` (the loop never hit \`break\`, so the \`else\` ran) and \`retries: 3\`.

Block 2 matches each message by its shape: \`ALERT 45.0\`, \`reading 21\`, \`alive\` (extra keys are allowed in a mapping pattern) and \`unknown\`. It needs Python 3.10 or newer.`,
      questions: [
        {
          q: 'How do you get the index while looping in Python?',
          a: 'Use `enumerate`: `for i, item in enumerate(items):`. Avoid `for i in range(len(items))` unless you really need only the index.',
        },
        {
          q: 'What does `zip` do with lists of different lengths?',
          a: 'It stops at the shortest one, silently. Use `zip(a, b, strict=True)` (3.10+) to raise an error, or `itertools.zip_longest` to fill missing values.',
        },
        {
          q: 'What is the `else` on a for loop?',
          a: 'It runs when the loop ends normally, without a `break`. It is used for search loops: break when found, handle "not found" in `else`.',
        },
        {
          q: 'Does Python have a switch statement?',
          a: 'Since 3.10 it has `match`/`case` (structural pattern matching), which can match values, types and the shape of dicts/tuples. Before that, people used `if/elif` or a dict of functions.',
        },
      ],
      spoken: `"Python's for loop always iterates over items, like for-of in JavaScript. When I need the index I use enumerate, and to walk two sequences together I use zip — with strict equals true if they must be the same length. I use continue to skip bad readings and break to stop early, and any or all for quick checks. Since 3.10 there's match-case, which can match the shape of a message, which is nice for routing different IoT message types."`,
      mistakes: [
        'Writing `for i in range(len(items)):` and then `items[i]` everywhere — use `enumerate`.',
        'Silent data loss with `zip` on lists of different lengths.',
        'Using `match/case` in code that must run on Python 3.9 or older — it is a syntax error there.',
        'Forgetting `:` at the end of `if`, `for`, `while`, `def` and `class` lines.',
        'Follow-up trap: "Is there a do-while?" No. Use `while True:` with a `break` at the end.',
      ],
      takeaway: 'Loop over items, not indexes: enumerate for counters, zip for pairs, any/all for checks, match/case for message shapes.',
    },
    {
      id: 'comprehensions',
      title: 'List, Dict & Set Comprehensions',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: '[expr for x in items if cond] is Python\'s map + filter in one readable line.',
      what: `A **comprehension** builds a new collection from an existing one in one line. It replaces JS \`.map()\` and \`.filter()\`:

- **List:** \`[r["value"] for r in readings if r["value"] is not None]\`
- **Dict:** \`{r["device"]: r["value"] for r in readings}\`
- **Set:** \`{r["site"] for r in readings}\` (unique sites)
- **Generator expression:** \`(x * 2 for x in values)\` — round brackets, **lazy** (makes items one at a time, see the generators topic). Often used directly: \`sum(v for v in values)\`.

Read it left to right as English: "give me \`expression\` **for** each item **in** this collection **if** the condition is true".

#### Deeper version
- **Filter vs transform:** an \`if\` at the end filters; a ternary at the start transforms: \`[v if v is not None else 0.0 for v in values]\`.
- **Nested loops:** \`[cell for row in grid for cell in row]\` flattens — the loops read in the same order as normal nested \`for\` statements.
- Comprehensions have their **own scope**: the loop variable does not leak out (unlike a normal \`for\`).
- They are usually faster than an equivalent \`for\` + \`.append\` loop because the loop runs in optimised C code inside the interpreter.
- **Readability rule:** if it needs more than one \`if\` and one \`for\`, or side effects, write a normal loop.
- Use a **generator expression** instead of a list when you only iterate once or feed \`sum/min/max/any\` — it avoids building a big list in memory.
- \`map()\` and \`filter()\` exist too and return lazy iterators, but comprehensions are considered more Pythonic.`,
      why: `Data cleaning is mostly "transform every item" and "keep only the good items". Comprehensions express that in one clear line, and interviewers expect you to use them instead of index-based loops.`,
      analogy: `A comprehension is a sorting machine on a conveyor: each item passes a gate (the \`if\`), and items that pass get repainted (the expression) and dropped into a new box (the list, dict or set).`,
      code: [
        {
          title: 'map + filter in one line',
          lang: 'python',
          code: `readings = [
    {"site": "BLR", "device": "t-1", "value": 21.0},
    {"site": "BLR", "device": "t-2", "value": None},
    {"site": "AMS", "device": "t-3", "value": 18.4},
    {"site": "AMS", "device": "m-1", "value": 1520.0},
]

# JS: readings.filter(r => r.value !== null).map(r => r.value)
values = [r["value"] for r in readings if r["value"] is not None]
print(values)

filled = [r["value"] if r["value"] is not None else 0.0 for r in readings]
print(filled)

latest = {r["device"]: r["value"] for r in readings}   # dict comprehension
sites = {r["site"] for r in readings}                  # set comprehension
print(latest["t-3"], sorted(sites))

temps = [r["value"] for r in readings if r["device"].startswith("t-") and r["value"] is not None]
print(sum(v for v in temps) / len(temps))              # generator expression

grid = [[1, 2], [3, 4], [5]]
print([cell for row in grid for cell in row])          # flatten`,
        },
        {
          title: 'Converting units and inverting a dict',
          lang: 'python',
          code: `celsius = {"t-1": 21.0, "t-2": 30.5}
fahrenheit = {d: round(c * 9 / 5 + 32, 1) for d, c in celsius.items()}
print(fahrenheit)                      # {'t-1': 69.8, 't-2': 86.9}

device_to_room = {"t-1": "R101", "t-2": "R102", "t-3": "R101"}
room_to_devices = {}
for device, room in device_to_room.items():
    room_to_devices.setdefault(room, []).append(device)
print(room_to_devices)                 # a normal loop is clearer here

x = "outer"
squares = [x * x for x in range(4)]
print(squares, x)                      # comprehension var does not leak`,
        },
      ],
      output: `Block 1 prints \`[21.0, 18.4, 1520.0]\` (None removed), then \`[21.0, 0.0, 18.4, 1520.0]\` (None replaced). \`latest["t-3"]\` is \`18.4\` and the unique sites are \`['AMS', 'BLR']\`. The average of temperature devices with data is \`19.7\`. The flatten gives \`[1, 2, 3, 4, 5]\`.

Block 2 converts to Fahrenheit: \`{'t-1': 69.8, 't-2': 86.9}\`. Grouping rooms uses a normal loop because it is easier to read: \`{'R101': ['t-1', 't-3'], 'R102': ['t-2']}\`. Finally \`[0, 1, 4, 9] outer\` shows that the comprehension's \`x\` did not overwrite the outer \`x\`.`,
      questions: [
        {
          q: 'What is a list comprehension?',
          a: 'A compact way to build a list: `[expression for item in iterable if condition]`. It combines map and filter and is usually faster and clearer than a loop with `.append()`.',
        },
        {
          q: 'List comprehension vs generator expression?',
          a: 'Square brackets build the whole list in memory immediately. Round brackets create a lazy generator that produces one item at a time — better for large data or when you only consume it once, e.g. `sum(x for x in rows)`.',
        },
        {
          q: 'Where does the `if` go when you want if/else?',
          a: 'A filtering `if` goes at the end: `[x for x in xs if x > 0]`. An if/else that transforms goes at the front: `[x if x > 0 else 0 for x in xs]`.',
        },
      ],
      spoken: `"A comprehension is Python's one-line map and filter: expression, for item in collection, if condition. I use list comprehensions to clean data, dict comprehensions to build lookups like device to value, and set comprehensions for unique values. When the data is large or I only need to feed it into sum or max, I use a generator expression with round brackets so nothing big is held in memory. If a comprehension gets nested or complicated, I switch back to a normal loop for readability."`,
      mistakes: [
        'Putting an if/else at the end: `[x for x in xs if x > 0 else 0]` is a syntax error — the ternary goes at the front.',
        'Writing deeply nested comprehensions nobody can read. Use a loop.',
        'Using a comprehension only for side effects (`[print(x) for x in xs]`) — it builds a useless list. Use a `for` loop.',
        'Building a huge list just to sum it. Use a generator expression.',
        'Follow-up trap: "Is there a tuple comprehension?" No — `(x for x in xs)` is a generator. Use `tuple(x for x in xs)`.',
      ],
      takeaway: 'Comprehensions = map + filter in one readable line; use round brackets (generators) when the data is big.',
    },
    {
      id: 'functions-args-kwargs',
      title: 'Functions, *args/**kwargs & the Default-Argument Trap',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'def defines functions; keyword arguments, *args and **kwargs make flexible signatures; never use a mutable default.',
      what: `A **function** is defined with \`def\`:

\`def average(values, precision=2):\`

- **Positional** arguments are matched by order; **keyword** arguments by name: \`average(temps, precision=1)\`.
- **Default values** make a parameter optional (\`precision=2\`).
- No \`return\` means the function returns \`None\`.
- Several values come back as one tuple: \`return low, high\`.
- **lambda** is a one-expression anonymous function: \`key=lambda r: r["ts"]\` (like a tiny JS arrow function).

\`*args\` collects extra positional arguments into a **tuple**. \`**kwargs\` collects extra keyword arguments into a **dict**. (The names are convention; the stars matter.) This is like JS rest parameters \`...args\`.

The same stars **unpack** when calling: \`f(*my_list)\` and \`f(**my_dict)\` (like JS spread).

#### Deeper version
**The default-argument trap:** default values are created **once, when the \`def\` line runs**, not on every call. A mutable default (\`[]\`, \`{}\`) is therefore **shared between all calls**:

\`def add(reading, batch=[])\` — every call without \`batch\` appends to the same list.

The fix is a \`None\` sentinel: \`def add(reading, batch=None): if batch is None: batch = []\`.

Other details:
- **Keyword-only** parameters come after \`*\`: \`def fetch(url, *, timeout=10)\` forces \`timeout=\` to be named — great for readability of flags.
- **Positional-only** parameters come before \`/\`.
- Order in a signature: \`def f(a, b=1, *args, c, d=2, **kwargs)\`.
- Functions are **first-class objects**: pass them around, store them in dicts, return them (closures work like JS; to reassign an outer variable use \`nonlocal\`, for a module-level one \`global\`).
- **Late binding:** closures look up variables when called, not when created — the classic \`[lambda: i for i in range(3)]\` returns 2, 2, 2.
- **Docstrings:** a string on the first line of the function documents it (\`help(f)\` shows it).`,
      why: `Clean function signatures make pipelines readable: \`fetch_readings(site_id, start, end, *, page_size=500, timeout=10)\` tells the reader exactly what is required and what is a tunable option. \`**kwargs\` lets wrappers and decorators pass options through. And the mutable-default bug is one of the most asked Python interview questions because it causes real data leaking between calls.`,
      analogy: `A default argument is like a shared office whiteboard placed in the meeting room once when the building opened. If each meeting writes on it and nobody gets a fresh one, the next meeting sees the old notes. \`None\` as default means "bring a fresh whiteboard each time".`,
      code: [
        {
          title: 'Defaults, keyword-only args, *args and **kwargs',
          lang: 'python',
          code: `def average(values, precision=2):
    """Return the mean of values, rounded."""
    return round(sum(values) / len(values), precision)

print(average([21.0, 22.5, 23.1]))             # 22.2
print(average([21.0, 22.5, 23.1], precision=0))

def fetch(url, *, timeout=10, retries=3):      # after *: must be named
    return f"GET {url} timeout={timeout} retries={retries}"

print(fetch("/readings", timeout=5))
# fetch("/readings", 5) -> TypeError: takes 1 positional argument

def log_event(event, *args, **kwargs):
    print(event, args, kwargs)

log_event("door_open", "B1", 3, site="BLR", floor=2)

point = ("BLR", 2)
options = {"timeout": 2, "retries": 0}
print(fetch(f"/sites/{point[0]}", **options))  # ** unpacks a dict into kwargs`,
        },
        {
          title: 'The mutable default argument trap and the fix',
          lang: 'python',
          code: `def add_bad(reading, batch=[]):      # [] is created ONCE
    batch.append(reading)
    return batch

print(add_bad(1))                    # [1]
print(add_bad(2))                    # [1, 2]  <- surprise, same list!
print(add_bad.__defaults__)          # ([1, 2],) - the default lives on the function

def add_good(reading, batch=None):   # None = "not given"
    if batch is None:
        batch = []                   # fresh list on every call
    batch.append(reading)
    return batch

print(add_good(1))                   # [1]
print(add_good(2))                   # [2]

# Late binding: closures read i when CALLED
funcs = [lambda: i for i in range(3)]
print([f() for f in funcs])          # [2, 2, 2]
funcs = [lambda i=i: i for i in range(3)]   # default captures value now
print([f() for f in funcs])          # [0, 1, 2]`,
        },
      ],
      output: `Block 1 prints \`22.2\` and \`22.0\`, then \`GET /readings timeout=5 retries=3\`. \`log_event\` shows \`door_open ('B1', 3) {'site': 'BLR', 'floor': 2}\` — extra positionals went into a tuple and extra keywords into a dict. The last call prints \`GET /sites/BLR timeout=2 retries=0\`.

Block 2: \`add_bad(2)\` returns \`[1, 2]\` because both calls share the single default list stored in \`add_bad.__defaults__\`. \`add_good\` creates a new list each time, so it prints \`[1]\` then \`[2]\`. The lambda list prints \`[2, 2, 2]\` (late binding) and, with the \`i=i\` default trick, \`[0, 1, 2]\`.`,
      questions: [
        {
          q: 'Why should you not use a list as a default argument?',
          a: 'Defaults are evaluated once at function definition time, so the same list is shared across all calls and keeps growing. Use `None` as the default and create the list inside the function.',
        },
        {
          q: 'What are *args and **kwargs?',
          a: '`*args` collects extra positional arguments into a tuple; `**kwargs` collects extra keyword arguments into a dict. They are used for flexible APIs and for wrappers/decorators that pass arguments through: `return func(*args, **kwargs)`.',
        },
        {
          q: 'What is a keyword-only argument?',
          a: 'A parameter after a bare `*` (or after `*args`) that can only be passed by name, e.g. `def fetch(url, *, timeout=10)`. It prevents confusing calls like `fetch(url, 5, True)`.',
        },
        {
          q: 'What does a function return if it has no return statement?',
          a: '`None`.',
        },
        {
          q: 'What is the difference between `global` and `nonlocal`?',
          a: '`global x` lets a function reassign a module-level variable. `nonlocal x` lets a nested function reassign a variable of its enclosing function. Reading never needs them; only assignment does.',
        },
      ],
      spoken: `"I define functions with def, use defaults for optional parameters and often make options keyword-only with a bare star, so calls read clearly, like fetch with timeout equals five. Star-args and double-star-kwargs collect extra positional and keyword arguments, which I mostly use in wrappers and decorators to pass everything through. The classic trap is a mutable default like an empty list: it's created once when the function is defined and then shared by every call. I always use None as the default and create the list inside."`,
      mistakes: [
        'Mutable default arguments (`[]`, `{}`, `set()`, or even `datetime.now()` — evaluated once!). Use `None` and build the value inside.',
        'Putting a parameter with a default before one without: `def f(a=1, b)` is a syntax error.',
        'Writing long lambdas. If it needs a name or more than one expression, use `def`.',
        'Late-binding closures in loops (all callbacks see the last value). Bind with a default `lambda i=i: ...` or `functools.partial`.',
        'Follow-up trap: "What does `def f(*, a)` mean?" There are no positional parameters; `a` must be passed by name.',
      ],
      takeaway: 'Use keyword-only options for clarity, *args/**kwargs for pass-through, and None — never [] — as a default.',
    },
    {
      id: 'truthiness-equality',
      title: 'Truthiness, == vs is, and Comparisons',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Empty things and zero are falsy; == compares values, is compares identity (same object) — use is only for None.',
      what: `**Truthiness:** any value can be used in an \`if\`. These are **falsy** (count as false): \`False\`, \`None\`, \`0\`, \`0.0\`, \`""\`, \`[]\`, \`{}\`, \`set()\`, \`()\`. **Everything else is truthy** — including \`"0"\`, \`"False"\` and \`[0]\`.

Big difference from JS: an **empty list and empty dict are falsy** in Python (in JS \`[]\` and \`{}\` are truthy). So \`if readings:\` means "if the list is not empty".

**== vs is:**
- \`==\` asks "do they have the **same value**?" (like JS \`===\` for values, but it also compares lists and dicts by content).
- \`is\` asks "are they the **same object** in memory?"

Rule: use \`is\` only for singletons — \`is None\`, \`is True\` rarely — and \`==\` for everything else.

#### Deeper version
- \`[1, 2] == [1, 2]\` is \`True\` (content), but \`[1, 2] is [1, 2]\` is \`False\` (two different lists). In JS, \`[1,2] === [1,2]\` is \`false\` — Python's \`==\` is deep.
- **Integer caching:** CPython pre-creates small ints from -5 to 256, so \`a = 256; b = 256; a is b\` is \`True\` but for 257 it may be \`False\`. Short strings may be **interned** too. Never rely on this — it is why \`is\` with numbers or strings is a bug.
- **and / or return an operand**, not a bool: \`name or "unknown"\` returns \`"unknown"\` if name is falsy (like JS \`||\`). There is no \`??\` operator — so \`value or default\` wrongly replaces a real \`0\` reading. Use \`value if value is not None else default\`.
- **Chained comparisons:** \`18 <= temp < 26\` works like maths.
- **NaN:** \`float("nan") == float("nan")\` is \`False\`; use \`math.isnan(x)\`.
- **Floats:** \`0.1 + 0.2 == 0.3\` is \`False\`; use \`math.isclose\`.
- Custom classes define equality with \`__eq__\`; a class's truthiness comes from \`__bool__\` or \`__len__\`.`,
      why: `Sensor data is full of legitimate zeros: 0 people in a room, 0 kWh at night, 0 °C outside. Code like \`if reading["value"]:\` or \`value or default\` silently treats those zeros as missing. Knowing truthiness and \`is None\` avoids corrupting KPIs, and \`== vs is\` is a classic interview question.`,
      analogy: `\`==\` asks "are these two cars the same model and colour?" \`is\` asks "is this literally the same car, same number plate?" Two identical cars are \`==\` but not \`is\`.`,
      code: [
        {
          title: 'Truthiness and the zero-reading bug',
          lang: 'python',
          code: `for v in [0, 0.0, "", [], {}, None, "0", [0], " "]:
    print(repr(v), bool(v))

occupancy = 0                           # real reading: room is empty
print(occupancy or "missing")           # 'missing'  <- BUG
print(occupancy if occupancy is not None else "missing")   # 0  <- correct

readings = []
if not readings:
    print("no readings in this batch")

temp = 22.5
print(18 <= temp < 26)                  # chained comparison: True`,
        },
        {
          title: '== vs is, caching, floats and NaN',
          lang: 'python',
          code: `import math

a = [1, 2]
b = [1, 2]
print(a == b, a is b)                  # True False

x = None
print(x is None)                       # the right way to check None

n1 = int("256"); n2 = int("256")
n3 = int("257"); n4 = int("257")
print(n1 is n2, n3 is n4)              # True False  (small-int cache: CPython detail)
print(n3 == n4)                        # True - always use == for values

print(0.1 + 0.2 == 0.3, math.isclose(0.1 + 0.2, 0.3))   # False True
nan = float("nan")
print(nan == nan, math.isnan(nan))     # False True
print(1 == 1.0, True == 1, "1" == 1)   # True True False`,
        },
      ],
      output: `Block 1 shows \`0\`, \`0.0\`, \`''\`, \`[]\`, \`{}\` and \`None\` are falsy, while \`'0'\`, \`[0]\` and \`' '\` are truthy. \`occupancy or "missing"\` wrongly prints \`missing\` for a real 0; the \`is not None\` version prints \`0\`. The empty list triggers \`no readings in this batch\`, and the chained comparison is \`True\`.

Block 2: \`True False\` (same content, different objects), \`True\` for the None check, \`True False\` for the cached 256 vs uncached 257 (a CPython detail), \`True\` for \`==\` on 257, \`False True\` for floats, \`False True\` for NaN, and \`True True False\`.`,
      questions: [
        {
          q: 'What is the difference between == and is?',
          a: '`==` compares values (calls `__eq__`); `is` compares identity — whether both names point to the same object. Use `is` for `None` (a singleton) and `==` for everything else.',
        },
        {
          q: 'Which values are falsy in Python?',
          a: '`False`, `None`, zero of any numeric type, and empty containers/strings: `""`, `[]`, `()`, `{}`, `set()`, `range(0)`. Everything else is truthy unless a class defines `__bool__`/`__len__` otherwise.',
        },
        {
          q: 'Why might `a is b` be True for 256 but False for 257?',
          a: 'CPython caches small integers from -5 to 256, so they are the same object. Larger ints created at runtime are separate objects. It is an implementation detail — never use `is` to compare numbers.',
        },
        {
          q: 'Does Python have a nullish coalescing operator like `??`?',
          a: 'No. `x or default` behaves like JS `||` and replaces any falsy value, including 0. For "only if None" write `x if x is not None else default`.',
        },
      ],
      spoken: `"In Python, False, None, zero and empty containers are falsy — and unlike JavaScript, an empty list or dict is falsy too, so 'if readings' means 'if not empty'. Double-equals compares values, deeply for lists and dicts, while 'is' checks whether it's the very same object, so I only use 'is' for None. A trap I watch for in sensor data is 'value or default', because it replaces a genuine zero reading; Python has no nullish operator, so I write an explicit 'is not None' check."`,
      mistakes: [
        '`if reading["value"]:` treats a real 0 reading as missing. Check `is not None`.',
        'Using `is` to compare strings or numbers — works by accident for small values, then breaks in production.',
        'Comparing floats with `==`. Use `math.isclose` or a tolerance.',
        'Checking `x == None` — works, but linters flag it; custom `__eq__` can make it lie. Use `is None`.',
        'Follow-up trap: "What does `[] == False` give?" `False` — an empty list is falsy, but it is not equal to `False`. Truthiness and equality are different questions.',
      ],
      takeaway: 'Empty and zero are falsy, so check `is not None` for data values; `==` compares values, `is` only for None.',
    },
    {
      id: 'exceptions',
      title: 'Exceptions: try/except/else/finally & Custom Errors',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'try/except catches specific errors, else runs on success, finally always runs; raise custom exception classes for domain errors.',
      what: `An **exception** is Python's error object — like a JS \`Error\` thrown with \`throw\`. In Python you **raise** it and **catch** it with \`except\`.

\`\`\`python
raw = "N/A"              # a bad sensor value
try:
    value = float(raw)
except ValueError:
    value = None
print(value)             # None
\`\`\`

The full shape has four parts:
- **try:** code that might fail.
- **except SomeError as err:** runs if that error happens. You can have several \`except\` blocks.
- **else:** runs only if **no** error happened.
- **finally:** **always** runs (close files, release locks), even after \`return\`.

Common built-in exceptions: \`ValueError\` (bad value, e.g. \`int("abc")\`), \`TypeError\` (wrong type), \`KeyError\` (missing dict key), \`IndexError\`, \`FileNotFoundError\`, \`ZeroDivisionError\`, \`TimeoutError\`.

**Custom errors** are classes that inherit from \`Exception\`:
\`class SensorDataError(Exception): pass\`

#### Deeper version
- **Catch specific exceptions.** A bare \`except:\` or \`except Exception:\` hides bugs (and bare \`except:\` even catches Ctrl+C via \`KeyboardInterrupt\`).
- **Exception hierarchy:** \`BaseException\` → \`Exception\` → \`LookupError\` → \`KeyError\`/\`IndexError\`. Catching a parent catches all children. Build your own small hierarchy: \`IngestError\` → \`SchemaError\`, \`SourceUnavailableError\`.
- **Chaining:** \`raise SchemaError("bad row") from err\` keeps the original cause in the traceback.
- **Re-raise** with a bare \`raise\` inside \`except\` to log and pass the error up unchanged.
- **EAFP vs LBYL:** Python style prefers "Easier to Ask Forgiveness than Permission" (try it, catch the error) over "Look Before You Leap" (check first) — fewer race conditions, e.g. a file deleted between the check and the open.
- **finally + return:** a \`return\` inside \`finally\` overrides any earlier return or exception — avoid it.
- **ExceptionGroup / except\\*** (3.11+) handle several errors at once, e.g. from \`asyncio.TaskGroup\`.
- In pipelines, decide per error: **retry** (timeouts, 503), **skip and quarantine** (one bad row → dead-letter table), or **fail fast** (missing config).`,
      why: `Real data is messy: a sensor sends \`"N/A"\`, an API times out, a file is half-written. Good exception handling keeps one bad row from killing a 10-million-row job, while still failing loudly on real bugs. Interviewers check that you catch narrowly, keep the cause, and clean up with finally or \`with\`.`,
      analogy: `try/except is a safety net under a trapeze artist. \`except\` is the net catching a specific kind of fall. \`else\` is the applause when no fall happened. \`finally\` is the crew packing the equipment away — it happens whether the act went well or not.`,
      code: [
        {
          title: 'try / except / else / finally',
          lang: 'python',
          code: `def parse_value(raw):
    try:
        value = float(raw)
    except (TypeError, ValueError) as err:     # catch only what you expect
        print(f"  bad value {raw!r}: {err.__class__.__name__}")
        return None
    else:
        print(f"  parsed {value}")              # runs only when no error
        return value
    finally:
        print("  finally always runs")

for raw in ["21.5", "N/A", None]:
    print("input:", repr(raw))
    parse_value(raw)`,
        },
        {
          title: 'Custom exception hierarchy, chaining and re-raise',
          lang: 'python',
          code: `class IngestError(Exception):
    """Base class for all ingestion errors."""

class SchemaError(IngestError):
    def __init__(self, field, row):
        super().__init__(f"missing field '{field}' in row {row}")
        self.field = field

def validate(row):
    try:
        return {"device": row["device"], "value": float(row["value"])}
    except KeyError as err:
        raise SchemaError(err.args[0], row) from err   # keep the cause

good, quarantined = [], []
for row in [{"device": "t-1", "value": "21"}, {"value": "3"}]:
    try:
        good.append(validate(row))
    except IngestError as err:          # catches SchemaError too
        quarantined.append(row)
        print("quarantine:", err, "| cause:", repr(err.__cause__))

print(len(good), len(quarantined))

try:
    try:
        1 / 0
    except ZeroDivisionError:
        print("logging, then re-raising")
        raise                           # bare raise keeps original traceback
except ZeroDivisionError as err:
    print("caught again:", err)`,
        },
      ],
      output: `Block 1: for \`"21.5"\` it prints \`parsed 21.5\` then \`finally always runs\`. For \`"N/A"\` float raises \`ValueError\`, and for \`None\` it raises \`TypeError\`; both are caught, print \`bad value ...\`, and \`finally\` still runs even though the except block returned.

Block 2: the second row has no \`device\`, so \`KeyError\` is turned into a \`SchemaError\` with the cause attached. It prints \`quarantine: missing field 'device' in row {'value': '3'} | cause: KeyError('device')\`, then \`1 1\`. The last part logs and re-raises, so the outer handler prints \`caught again: division by zero\`.`,
      questions: [
        {
          q: 'What is the difference between else and finally in a try block?',
          a: '`else` runs only if the try block raised no exception. `finally` always runs — success, exception, or return — and is used for cleanup.',
        },
        {
          q: 'Why is a bare `except:` bad?',
          a: 'It catches everything, including `KeyboardInterrupt` and `SystemExit`, and hides real bugs like typos (`NameError`). Catch the specific exceptions you can handle; at most `except Exception` at a top-level boundary, with logging.',
        },
        {
          q: 'How do you create a custom exception?',
          a: 'Subclass `Exception` (or your own base error): `class SchemaError(IngestError): pass`. Add fields in `__init__` if callers need details, and call `super().__init__(message)`.',
        },
        {
          q: 'What does `raise X from err` do?',
          a: 'It chains exceptions: the new error stores the original in `__cause__`, and the traceback shows both ("The above exception was the direct cause of..."). It keeps debugging information when you translate low-level errors into domain errors.',
        },
      ],
      spoken: `"I use try-except around the specific operation that can fail and catch only the exceptions I can handle, like ValueError when parsing a sensor value. Else holds the success path and finally holds cleanup, although for files and connections I prefer a with block. For domain errors I create a small hierarchy, like IngestError with SchemaError under it, and I use 'raise from' to keep the original cause. In pipelines I decide per error type whether to retry, quarantine the bad record, or fail fast."`,
      mistakes: [
        'Bare `except:` or `except Exception: pass` — silently swallows bugs. At least log with `logger.exception(...)`.',
        'Wrapping a whole 50-line function in one try. Keep the try block small so you know what failed.',
        'Raising a new error without `from err` and losing the original traceback.',
        'Returning from `finally` — it swallows the exception.',
        'Follow-up trap: "Can you catch several exceptions in one except?" Yes, with a tuple: `except (ValueError, TypeError) as err:`.',
      ],
      takeaway: 'Catch narrowly, chain with `raise ... from`, clean up in `finally` (or `with`), and use a custom error hierarchy for your domain.',
    },
    {
      id: 'modules-imports-main',
      title: 'Modules, Packages, Imports & if __name__ == "__main__"',
      level: 'basic',
      priority: 'must',
      frequency: 'common',
      summary: 'A .py file is a module, a folder of modules is a package; the __main__ guard runs code only when the file is executed directly.',
      what: `- A **module** is any \`.py\` file. \`sensors.py\` is the module \`sensors\`.
- A **package** is a folder of modules, usually with an \`__init__.py\` file. \`ingest/readers.py\` is \`ingest.readers\`.

Ways to import:
- \`import json\` → use \`json.loads(...)\`.
- \`from datetime import datetime, timezone\` → use the names directly.
- \`import pandas as pd\` → an alias (a short nickname).
- \`from ingest.readers import read_csv\` → from your own package.

**\`if __name__ == "__main__":\`** — every module has a variable \`__name__\`. When you **run** the file (\`python app.py\`), \`__name__\` is \`"__main__"\`. When another file **imports** it, \`__name__\` is the module name. So code under this guard runs only when the file is the entry point — not when it is imported (by tests, for example).

#### Deeper version
- **Imports run the module's top-level code once** and cache it in \`sys.modules\`; later imports reuse the cached module (like Node's \`require\` cache).
- **Search path:** Python looks in the script's folder, then \`PYTHONPATH\`, then installed packages (\`sys.path\`). Naming your file \`json.py\` or \`pandas.py\` **shadows** the real library — a classic bug.
- **Absolute vs relative imports:** \`from ingest.readers import x\` vs \`from .readers import x\` (relative, only inside packages).
- **\`python -m package.module\`** runs a module as a script with the package root on the path — the right way to run code inside a package.
- **src layout:** \`src/sensor_ingest/...\` plus \`pyproject.toml\` — install it in editable mode with \`pip install -e .\` so imports work the same in tests, scripts and the built wheel.
- **Circular imports** (a imports b, b imports a) cause \`ImportError\` or half-initialised modules; fix by moving shared code into a third module or importing inside a function.
- \`__init__.py\` can re-export a clean public API; \`__all__\` lists what \`from pkg import *\` exports (avoid \`import *\` anyway).
- Avoid heavy work at import time (DB connections, reading big files) — it slows every import, including tests.`,
      why: `Real data platforms are packages, not single notebooks: shared readers, validators and API clients are imported by jobs, tests and APIs. The \`__main__\` guard lets one file be both an importable library and a runnable script. Shadowing and circular imports are frequent "why does this fail on the cluster?" problems.`,
      analogy: `A module is one recipe card; a package is the recipe binder. Importing is photocopying a recipe into your kitchen once. The \`__main__\` guard is a note on the card: "only cook this when this card is the one on the counter, not when someone just copies a sauce from it".`,
      code: [
        {
          title: 'A small package layout',
          lang: 'text',
          code: `sensor-ingest/
├── pyproject.toml
├── src/
│   └── sensor_ingest/
│       ├── __init__.py        # marks the package; can re-export names
│       ├── readers.py         # def read_csv(path): ...
│       ├── validate.py        # from .readers import read_csv  (relative)
│       └── main.py            # entry point with the __main__ guard
└── tests/
    └── test_validate.py       # from sensor_ingest.validate import ...`,
        },
        {
          title: 'The __main__ guard (save as units.py and run it)',
          lang: 'python',
          code: `"""units.py - helpers that can be imported OR run as a script."""
import sys

def c_to_f(celsius: float) -> float:
    return celsius * 9 / 5 + 32

def main(argv: list) -> int:
    for raw in argv or ["21.5"]:
        print(f"{raw} C = {c_to_f(float(raw)):.1f} F")
    return 0

print("module loaded, __name__ =", __name__)   # runs on import AND on run

if __name__ == "__main__":     # only when executed: python units.py 30
    sys.exit(main(sys.argv[1:]))`,
        },
      ],
      output: `Running \`python units.py\` prints \`module loaded, __name__ = __main__\`, then \`21.5 C = 70.7 F\` (default input). Running \`python units.py 30\` prints \`30 C = 86.0 F\`.

If another file does \`from units import c_to_f\`, only \`module loaded, __name__ = units\` is printed — \`main()\` does not run, so tests can import \`c_to_f\` without side effects.`,
      questions: [
        {
          q: 'What does `if __name__ == "__main__":` do?',
          a: 'It runs the block only when the file is executed directly. When imported, `__name__` is the module\'s name, so the block is skipped. It lets a module be both a library and a script.',
        },
        {
          q: 'What is the difference between a module and a package?',
          a: 'A module is a single `.py` file. A package is a directory of modules (usually with `__init__.py`) that can contain sub-packages, imported with dotted names like `sensor_ingest.readers`.',
        },
        {
          q: 'What happens when you import a module twice?',
          a: 'The module code runs only on the first import; the module object is cached in `sys.modules` and later imports return the cached object.',
        },
        {
          q: 'How do you fix a circular import?',
          a: 'Move the shared code into a separate module both can import, import the module (not names) so lookup happens later, or move the import inside the function that needs it.',
        },
      ],
      spoken: `"Each Python file is a module and a folder of modules is a package. I import with import or from-import, and use aliases like pd for pandas. Module top-level code runs once on first import and is cached. The 'if name equals main' guard makes code run only when the file is executed directly, so tests and other modules can import functions without starting the job. For real projects I use a src layout with pyproject.toml, install it in editable mode, and run modules with python -m."`,
      mistakes: [
        'Naming a file after a library (`json.py`, `pandas.py`, `requests.py`) — your file shadows the real one and imports break strangely.',
        'Putting side effects (DB connections, API calls) at module top level instead of in a function.',
        'Running a file inside a package with `python path/to/file.py` and getting relative-import errors. Use `python -m package.module`.',
        'Using `from x import *` — pollutes the namespace and hides where names come from.',
        'Follow-up trap: "Is `__init__.py` required?" Not strictly since Python 3.3 (namespace packages), but include it for normal packages — tools and tests expect it.',
      ],
      takeaway: 'Files are modules, folders are packages, imports run once and are cached; the `__main__` guard keeps scripts importable.',
    },
    {
      id: 'classes-dunder-methods',
      title: 'Classes, self, Inheritance & Dunder Methods',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Classes bundle data and behaviour; __init__ is the constructor, self is this, and dunder methods plug objects into Python syntax.',
      what: `A **class** is a blueprint for objects, like a JS \`class\`.

- \`__init__(self, ...)\` is the **constructor** (JS \`constructor\`). It runs when you call \`Sensor("t-1")\` — no \`new\` keyword.
- \`self\` is the object itself (JS \`this\`). It is written **explicitly** as the first parameter of every method, and you must use \`self.name\` to reach attributes.
- **Inheritance:** \`class TempSensor(Sensor):\`. Call the parent with \`super().__init__(...)\`.
- There is no \`private\` keyword. A leading underscore \`_cache\` means "internal, please don't touch" (a convention).

**Dunder methods** ("double underscore", also called magic methods) let your objects work with Python syntax:
- \`__repr__\` — developer-friendly text (shown in the REPL, logs, debuggers). \`__str__\` — user-friendly text for \`print\`.
- \`__eq__\` — makes \`==\` compare values. \`__hash__\` — lets objects be dict keys / set members.
- \`__len__\`, \`__iter__\`, \`__getitem__\`, \`__contains__\` — make objects behave like collections.
- \`__lt__\` — makes \`<\` and \`sorted()\` work. \`__add__\` — makes \`+\` work. \`__enter__/__exit__\` — make \`with\` work.

#### Deeper version
- **Class attributes vs instance attributes:** a variable written in the class body is **shared by all instances**. A mutable class attribute (\`readings = []\`) is the class-level version of the mutable-default trap — set per-instance data in \`__init__\`.
- **@property** turns a method into a computed attribute (\`sensor.is_stale\`) and can add validation on set.
- **@classmethod** receives the class (\`cls\`) — used for alternative constructors like \`Reading.from_json(d)\`. **@staticmethod** receives nothing — just a function grouped inside the class.
- **Name mangling:** \`__secret\` (two leading underscores) becomes \`_ClassName__secret\` to avoid clashes in subclasses; it is not real privacy.
- **MRO** (Method Resolution Order): with multiple inheritance, Python searches classes in a fixed order (\`Class.__mro__\`) — \`super()\` follows it.
- **Abstract base classes:** \`abc.ABC\` + \`@abstractmethod\` force subclasses to implement a method — e.g. every \`DeviceConnector\` must implement \`read()\`. \`typing.Protocol\` gives duck-typed interfaces checked by type checkers.
- If you define \`__eq__\`, Python sets \`__hash__\` to \`None\` (unhashable) unless you also define \`__hash__\`.
- **Composition over inheritance:** prefer a class that *has* a client over deep inheritance trees.`,
      why: `Classes model the domain of a building platform: a \`Device\`, a \`Meter\`, a \`BacnetConnector\`, an API client that holds a session and a token. Dunder methods make them pleasant to use and debug (\`repr\` in logs) and make them sortable, comparable and usable in sets. Class attributes vs instance attributes is a favourite trick question.`,
      analogy: `A class is a cookie cutter; objects are the cookies. \`self\` is "this particular cookie". Dunder methods are standard sockets on the cookie: plug it into \`print\`, \`==\`, \`len\` or \`for\`, and Python knows which method to call.`,
      code: [
        {
          title: 'A sensor class with properties and dunder methods',
          lang: 'python',
          code: `from datetime import datetime, timedelta, timezone

class Sensor:
    unit = "C"                                   # class attribute: shared

    def __init__(self, device_id, site):
        self.device_id = device_id               # instance attributes
        self.site = site
        self._readings = []                      # "internal" by convention

    def add(self, value, ts):
        self._readings.append((ts, value))

    @property
    def last_value(self):
        return self._readings[-1][1] if self._readings else None

    @classmethod
    def from_topic(cls, topic):                  # alternative constructor
        _, site, device = topic.split("/")
        return cls(device, site)

    def __repr__(self):
        return f"Sensor({self.device_id!r}, site={self.site!r}, n={len(self)})"

    def __len__(self):
        return len(self._readings)

    def __eq__(self, other):
        return isinstance(other, Sensor) and (self.site, self.device_id) == (other.site, other.device_id)

    def __hash__(self):
        return hash((self.site, self.device_id))

now = datetime.now(timezone.utc)
s = Sensor.from_topic("site/BLR-01/t-07")
s.add(21.5, now - timedelta(minutes=5))
s.add(21.9, now)
print(s, s.last_value, len(s))
print(s == Sensor("t-07", "BLR-01"), len({s, Sensor("t-07", "BLR-01")}))`,
        },
        {
          title: 'Inheritance, abstract base class and the class-attribute trap',
          lang: 'python',
          code: `from abc import ABC, abstractmethod

class Connector(ABC):
    def __init__(self, name):
        self.name = name

    @abstractmethod
    def read(self) -> dict: ...

    def describe(self):
        return f"{type(self).__name__}({self.name})"

class ModbusConnector(Connector):
    def __init__(self, name, register):
        super().__init__(name)              # call the parent constructor
        self.register = register

    def read(self):
        return {"source": self.name, "register": self.register, "value": 230.1}

m = ModbusConnector("meter-1", 40001)
print(m.describe(), m.read()["value"])

try:
    Connector("x")
except TypeError as err:
    print("TypeError:", err)

class BadBuffer:
    items = []                               # shared by ALL instances!
a, b = BadBuffer(), BadBuffer()
a.items.append(1)
print(b.items)                               # [1] - surprise`,
        },
      ],
      output: `Block 1 builds the sensor from an MQTT-style topic, adds two readings and prints \`Sensor('t-07', site='BLR-01', n=2) 21.9 2\`. Because \`__eq__\` and \`__hash__\` use \`(site, device_id)\`, a new object with the same ids is equal, and a set of both has length 1: \`True 1\`.

Block 2 prints \`ModbusConnector(meter-1) 230.1\`. Creating the abstract \`Connector\` directly raises \`TypeError: Can't instantiate abstract class Connector ...\` (exact wording differs slightly by Python version). The last line prints \`[1]\` because \`items\` lives on the class and is shared.`,
      questions: [
        {
          q: 'What is `self`?',
          a: 'The instance the method was called on — Python\'s `this`. Python passes it automatically (`s.add(1)` is `Sensor.add(s, 1)`), but you must declare it explicitly as the first parameter.',
        },
        {
          q: '`__str__` vs `__repr__`?',
          a: '`__repr__` is the unambiguous developer representation (used in the REPL, logs, containers) — ideally looks like code to recreate the object. `__str__` is the readable version for `print`/`str()`; if missing, Python falls back to `__repr__`.',
        },
        {
          q: 'classmethod vs staticmethod?',
          a: 'A classmethod receives the class as `cls` and is used for alternative constructors or class-level logic that should respect subclasses. A staticmethod receives neither instance nor class — just a function namespaced in the class.',
        },
        {
          q: 'What is the difference between a class attribute and an instance attribute?',
          a: 'A class attribute is defined in the class body and shared by all instances; an instance attribute is set on `self` (usually in `__init__`) and belongs to one object. Mutable class attributes are a common shared-state bug.',
        },
        {
          q: 'What happens if you define `__eq__` but not `__hash__`?',
          a: 'Python sets `__hash__` to None, so instances become unhashable and cannot be put in sets or used as dict keys. Define `__hash__` on the same immutable fields used for equality.',
        },
      ],
      spoken: `"Python classes work like JS classes: init is the constructor and self is this, but self is explicit in every method. I use properties for computed attributes, classmethods for alternative constructors like from-json, and abstract base classes to define interfaces, for example every device connector must implement read. Dunder methods plug my objects into the language — repr for good logs, eq and hash for comparisons and sets, len and iter to behave like collections. One trap I watch for is mutable class attributes, which are shared by every instance."`,
      mistakes: [
        'Forgetting `self` as the first parameter → `TypeError: takes 0 positional arguments but 1 was given`.',
        'Defining mutable data in the class body instead of in `__init__` — shared by every instance.',
        'Forgetting `super().__init__(...)` in a subclass, so parent attributes never get set.',
        'Defining `__eq__` without `__hash__` and then putting objects in a set.',
        'Follow-up trap: "Does Python have private attributes?" Not really — `_x` is a convention and `__x` only name-mangles. Privacy is by agreement.',
      ],
      takeaway: 'init + explicit self, properties and classmethods for clean APIs, dunder methods to plug into Python syntax — and no mutable class attributes.',
    },
    {
      id: 'dataclasses-enums',
      title: 'Dataclasses & Enums',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: '@dataclass writes __init__, __repr__ and __eq__ for you; Enum gives safe named constants.',
      what: `A **dataclass** is a class that mostly holds data. You list the fields with type hints, and the \`@dataclass\` decorator **generates** \`__init__\`, \`__repr__\` and \`__eq__\` automatically:

\`\`\`python
from dataclasses import dataclass

@dataclass
class Reading:
    device_id: str
    value: float
    unit: str = "C"

print(Reading("t-1", 21.5))   # Reading(device_id='t-1', value=21.5, unit='C')
\`\`\`

Think of it as a typed JS object literal with a constructor and \`toString\` for free.

An **Enum** (enumeration) is a fixed set of named constants: \`class Metric(Enum): TEMP = "temperature"\`. It stops typos — \`Metric.TEMPP\` is an error, but the string \`"temprature"\` would silently pass.

#### Deeper version
- \`@dataclass(frozen=True)\` makes instances **immutable** and hashable — good for keys and value objects.
- \`@dataclass(order=True)\` generates \`<\`, \`>\` etc. comparing fields in order.
- \`slots=True\` (3.10+) uses less memory and blocks typos in attribute names — useful when you hold millions of small objects (though at that scale you probably want pandas or Spark).
- **Mutable defaults:** \`tags: list = []\` raises an error; use \`field(default_factory=list)\`.
- \`__post_init__\` runs after the generated \`__init__\` — use it for validation or derived fields.
- \`dataclasses.asdict(obj)\` converts to a dict (e.g. before \`json.dumps\`). \`dataclasses.replace(obj, value=0)\` makes a modified copy (handy with frozen).
- **Dataclass vs Pydantic:** dataclasses do **not** validate or convert types at runtime — \`Reading("t-1", "abc")\` is accepted. Use **Pydantic** at system boundaries (API input, JSON from devices) and dataclasses for internal data.
- **Enum types:** \`Enum\`, \`IntEnum\`, \`StrEnum\` (3.11+, members are real strings), \`auto()\` for automatic values. \`Metric("temperature")\` looks up by value; \`Metric["TEMP"]\` by name.
- **NamedTuple** is the immutable, tuple-based alternative.`,
      why: `Pipelines pass the same shapes around all day — a reading, a device, a site config. Dataclasses remove boilerplate and give readable \`repr\` in logs; frozen ones are safe dict keys. Enums keep metric names, device states and units consistent across code, which matters for data quality.`,
      analogy: `A dataclass is a pre-printed form: you declare the boxes (fields) once, and Python prints the form, fills it, and knows how to compare two forms. An enum is a drop-down menu instead of a free-text box — nobody can type a misspelled option.`,
      code: [
        {
          title: 'Dataclass with defaults, validation and frozen keys',
          lang: 'python',
          code: `from dataclasses import dataclass, field, asdict, replace
from datetime import datetime, timezone
from enum import Enum

class Metric(str, Enum):          # str mixin: members behave like strings
    TEMP = "temperature"
    CO2 = "co2"
    KWH = "energy_kwh"

@dataclass
class Reading:
    device_id: str
    metric: Metric
    value: float
    ts: datetime
    tags: list = field(default_factory=list)   # fresh list per instance

    def __post_init__(self):
        if self.metric is Metric.CO2 and self.value < 0:
            raise ValueError("CO2 cannot be negative")

@dataclass(frozen=True)
class DeviceKey:
    site: str
    device_id: str

ts = datetime(2026, 1, 5, 8, 0, tzinfo=timezone.utc)
r = Reading("c-1", Metric.CO2, 640.0, ts)
print(r)
print(asdict(r)["metric"], r.metric.value, Metric("co2") is Metric.CO2)
print(replace(r, value=700.0).value, r.value)

latest = {DeviceKey("BLR-01", "c-1"): r}       # frozen -> hashable
print(latest[DeviceKey("BLR-01", "c-1")].value)

try:
    Reading("c-2", Metric.CO2, -5, ts)
except ValueError as err:
    print("rejected:", err)

print(Reading("t-9", Metric.TEMP, "not a number", ts).value)  # no runtime type check!`,
        },
      ],
      output: `It prints the generated repr: \`Reading(device_id='c-1', metric=<Metric.CO2: 'co2'>, value=640.0, ts=datetime.datetime(2026, 1, 5, 8, 0, tzinfo=datetime.timezone.utc), tags=[])\`. Then \`Metric.CO2 co2 True\` (\`asdict\` keeps the enum member), \`700.0 640.0\` (\`replace\` made a copy), and \`640.0\` from the dict lookup with a frozen key.

The negative CO2 reading is rejected by \`__post_init__\`. The last line prints \`not a number\` — proof that dataclasses don't check types at runtime.`,
      questions: [
        {
          q: 'What does @dataclass generate?',
          a: '`__init__`, `__repr__` and `__eq__` by default; with `order=True` the comparison methods, with `frozen=True` immutability plus `__hash__`.',
        },
        {
          q: 'How do you give a dataclass field a list default?',
          a: 'With `field(default_factory=list)`. A plain `= []` is rejected because it would be shared between instances (the mutable-default trap).',
        },
        {
          q: 'Dataclass vs Pydantic model?',
          a: 'Dataclasses are lightweight containers with no runtime validation. Pydantic validates and converts input (e.g. `"21.5"` → `21.5`), gives clear errors and JSON serialisation — use it at boundaries like API requests and device payloads.',
        },
        {
          q: 'Why use an Enum instead of string constants?',
          a: 'A fixed, discoverable set of values: typos fail loudly, IDEs autocomplete, and type checkers can verify that a function only receives valid members.',
        },
      ],
      spoken: `"For internal data I use dataclasses: I declare typed fields and get init, repr and equality for free. I use frozen dataclasses for value objects and dict keys, default_factory for list fields, and post_init for simple checks. Dataclasses don't validate types at runtime, so at boundaries — API input or JSON from devices — I use Pydantic instead. For fixed sets like metric names or device states I use Enums, so a typo is an error rather than a silent bad value."`,
      mistakes: [
        'Assuming type hints on a dataclass are enforced — they are not.',
        'Using `tags: list = []` — raises `ValueError: mutable default`. Use `default_factory`.',
        'Mutating a frozen dataclass → `FrozenInstanceError`. Use `dataclasses.replace`.',
        'Comparing an enum to a raw string with a plain `Enum`: `Metric.TEMP == "temperature"` is False unless it mixes in `str` (or is a `StrEnum`).',
        'Follow-up trap: "Dataclass vs NamedTuple?" NamedTuple is immutable and tuple-like (indexable, unpackable); dataclasses are mutable by default, support defaults factories, post_init and more options.',
      ],
      takeaway: 'Dataclasses kill boilerplate for internal records, enums kill magic strings — and neither validates input; Pydantic does.',
    },
    {
      id: 'iterators-generators',
      title: 'Iterators & Generators (yield) for Streaming Large Data',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'A generator function uses yield to produce items one at a time, so you can process a 50 GB file with almost no memory.',
      what: `An **iterable** is anything you can loop over (list, dict, file, range). An **iterator** is the object that hands out the items one by one: Python calls \`iter(x)\` to get it and \`next()\` to get each item, until it raises \`StopIteration\`. A \`for\` loop does this for you.

A **generator** is the easiest way to write an iterator. It is a function that uses **\`yield\`** instead of \`return\`:
- Calling it does **not** run the body; it returns a generator object.
- Each \`next()\` runs the body until the next \`yield\`, hands out that value, and **pauses**, remembering all local variables.
- When the function ends, the loop stops.

So a generator produces values **lazily**, one at a time, instead of building a whole list in memory. A file object is already an iterator over lines, so \`for line in f:\` reads one line at a time.

JS has the same idea: \`function*\` and \`yield\`.

#### Deeper version
- **Memory:** a list of 100 million readings needs gigabytes; a generator pipeline holds one reading at a time. This is how you stream large CSV/JSON-lines files, paginated APIs and Kafka-style feeds.
- **Pipelines:** chain small generators — \`read_lines → parse → filter_valid → batch(1000) → write\`. Each stage pulls from the previous one; nothing is materialised until the end.
- **One-shot:** a generator can be consumed only once. A second loop gets nothing. Re-create it, or \`list()\` it if it is small.
- **\`yield from\`** delegates to another iterable (\`yield from read_file(p)\` for each file).
- **Generator expressions** \`(parse(l) for l in f)\` are inline generators.
- **itertools** helps: \`islice\` (first N), \`chain\` (concatenate), \`groupby\` (group consecutive keys), \`batched\` (3.12+; chunks of N).
- **Cleanup:** wrap generators that open resources in \`with\`, so the file closes even if the consumer stops early.
- Generators can also receive values (\`.send()\`) — the basis of old-style coroutines — but you rarely need that today.
- PySpark and pandas \`read_csv(chunksize=...)\` use the same "stream in chunks" idea at bigger scale.`,
      why: `Building and sensor data is big: one site can produce millions of readings a day. Loading a whole export into a list crashes a container with \`MemoryError\` or gets it OOM-killed. Generators let you stream, filter, batch and upload with constant memory — a core data-engineering skill and a frequent interview question.`,
      analogy: `A list is a printed phone book — all pages exist at once. A generator is a receptionist who reads you one number at a time when you ask "next?". They remember where they stopped, and they never need to print the whole book.`,
      code: [
        {
          title: 'Streaming a large CSV with a generator pipeline',
          lang: 'python',
          code: `import csv
import os
import tempfile
from itertools import islice

# create a sample file (in real life: a 20 GB export)
path = os.path.join(tempfile.gettempdir(), "readings_demo.csv")
with open(path, "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["device_id", "metric", "value"])
    for i in range(100_000):
        w.writerow([f"t-{i % 5}", "temperature", "N/A" if i % 997 == 0 else 20 + i % 7])

def read_rows(path):
    with open(path, newline="") as f:            # file closes when done
        yield from csv.DictReader(f)             # one row at a time

def parse(rows):
    for row in rows:
        try:
            row["value"] = float(row["value"])
        except ValueError:
            continue                             # skip bad readings
        yield row

def batched(items, size):
    batch = []
    for item in items:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch                              # don't forget the last partial batch

pipeline = batched(parse(read_rows(path)), 25_000)
for n, batch in enumerate(pipeline, start=1):
    print(f"batch {n}: {len(batch)} rows, first={batch[0]['device_id']}")

print([r["value"] for r in islice(parse(read_rows(path)), 3)])`,
        },
        {
          title: 'How a generator pauses, and the one-shot trap',
          lang: 'python',
          code: `def countdown(n):
    print("  start")
    while n > 0:
        yield n            # pause here, hand out n
        n -= 1
    print("  done")

gen = countdown(2)         # nothing printed yet - body hasn't started
print(type(gen).__name__)
print(next(gen))           # runs to first yield
print(next(gen))
try:
    next(gen)
except StopIteration:
    print("StopIteration")

squares = (x * x for x in range(3))
print(list(squares))       # [0, 1, 4]
print(list(squares))       # [] - already used up!`,
        },
      ],
      output: `Block 1 writes 100,000 rows (about 100 contain \`N/A\`), then streams them: \`parse\` silently drops the 101 bad rows, leaving 99,899. Batches of 25,000 print as \`batch 1: 25000 rows\`, \`batch 2: 25000\`, \`batch 3: 25000\`, then a final partial \`batch 4: 24899 rows\`. Only one batch is in memory at a time. \`islice\` takes just the first 3 parsed values: \`[21.0, 22.0, 23.0]\` (row 0 was \`N/A\` and skipped).

Block 2 shows that creating \`gen\` prints nothing; \`start\` appears only on the first \`next\`, which returns \`2\`, then \`1\`, then \`done\` is printed and \`StopIteration\` is raised. The generator expression yields \`[0, 1, 4]\` once and \`[]\` the second time.`,
      questions: [
        {
          q: 'What is a generator and why use it?',
          a: 'A function with `yield` that returns a lazy iterator. It produces values one at a time and pauses between them, so memory stays constant no matter how much data flows through — ideal for large files, streams and pagination.',
        },
        {
          q: 'Iterable vs iterator?',
          a: 'An iterable can produce an iterator (`__iter__`): lists, dicts, files. An iterator produces values with `__next__` and remembers its position; it is consumed once. Every iterator is iterable, but a list is not an iterator.',
        },
        {
          q: 'yield vs return?',
          a: '`return` ends the function and sends back one value. `yield` sends back a value and pauses, so the function can continue later and produce many values.',
        },
        {
          q: 'How would you process a 50 GB CSV in Python on a small machine?',
          a: 'Stream it: iterate the file line by line with `csv.reader`/`DictReader` inside a generator pipeline, process in batches, and write results incrementally. With pandas use `read_csv(chunksize=...)`. If it has to be done regularly or faster, move it to Spark/Databricks.',
        },
      ],
      spoken: `"A generator is a function that uses yield. Calling it gives me a lazy iterator: each next runs until the next yield, hands out a value, and pauses with its state kept. That means I can stream data with constant memory. For example, to process a huge sensor export I'd chain generators — read rows, parse and drop bad values, batch into chunks of a few thousand, then write each batch — so only one batch is ever in memory. The one trap is that generators are single-use: a second loop sees nothing."`,
      mistakes: [
        'Looping over the same generator twice and getting nothing the second time.',
        'Calling `list()` on a huge generator "to debug" — you just loaded everything into memory.',
        'Forgetting to yield the last partial batch in a batching generator.',
        'Opening a file inside a generator without `with` — it stays open if the consumer stops early.',
        'Follow-up trap: "Is `range` a generator?" No — it is a lazy, re-iterable sequence object (supports `len`, indexing and `in`), but it is not consumed like a generator.',
      ],
      takeaway: 'yield turns a function into a lazy stream: chain generators to process huge data in constant memory — but each one is single-use.',
    },
    {
      id: 'decorators',
      title: 'Decorators (incl. a Retry Decorator)',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'A decorator is a function that wraps another function to add behaviour — timing, logging, retries, caching, auth — with @name.',
      what: `In Python, functions are values: you can pass them to other functions and return them. A **decorator** is a function that **takes a function and returns a new function** that adds some behaviour around it.

The \`@\` syntax is a shortcut:

\`\`\`python
def timed(func):                  # takes a function...
    def wrapper(*args, **kwargs):
        print("calling", func.__name__)
        return func(*args, **kwargs)
    return wrapper                # ...and returns a new one

@timed
def load():
    return "data"

print(load())                     # calling load, then data
\`\`\`

means exactly \`load = timed(load)\`.

Inside, the decorator defines a **wrapper** function that does something before, calls the original with \`*args, **kwargs\`, does something after, and returns the result. It is the same idea as Express middleware or a JS higher-order function — but attached to the function definition.

Built-in decorators you already met: \`@property\`, \`@classmethod\`, \`@staticmethod\`, \`@dataclass\`. FastAPI routes (\`@app.get("/")\`) and pytest fixtures (\`@pytest.fixture\`) are decorators too.

#### Deeper version
- **\`functools.wraps(func)\`** copies the original name, docstring and signature to the wrapper. Without it, every decorated function looks like \`wrapper\` in logs, tracebacks and FastAPI docs.
- **Decorators with arguments** need **three levels**: \`@retry(times=3)\` calls \`retry(times=3)\`, which returns the real decorator, which returns the wrapper.
- **Retry decorator** design: retry only on **transient** errors (timeouts, connection errors, HTTP 429/503), use **exponential backoff with jitter** (random extra delay) so many clients don't retry at the same instant, cap the attempts, and re-raise the last error. Only retry **idempotent** operations (safe to repeat), or use idempotency keys. In production, the \`tenacity\` library does this well.
- **Stacking:** \`@a\` above \`@b\` means \`a(b(f))\` — \`b\` wraps first, \`a\` is outermost.
- **Caching:** \`@functools.lru_cache(maxsize=...)\` / \`@functools.cache\` memoise pure functions.
- Decorating an \`async def\` needs an \`async\` wrapper that \`await\`s the call.
- Decorators run **at import time** (when the \`def\` executes), which is how frameworks register routes.`,
      why: `Cross-cutting concerns — retries for flaky building APIs, timing of pipeline steps, logging, authentication, caching — should not be copy-pasted into every function. Decorators keep that logic in one place. "Write a retry decorator" and "write a timing decorator" are very common live-coding tasks.`,
      analogy: `A decorator is gift wrapping. The gift (your function) is unchanged inside, but the wrapping adds something — a card (logging), bubble wrap (retry on failure), a timer label. \`@wraps\` keeps the original gift tag visible on the outside.`,
      code: [
        {
          title: 'A timing decorator',
          lang: 'python',
          code: `import functools
import time

def timed(func):
    @functools.wraps(func)                    # keep name/docstring
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return func(*args, **kwargs)
        finally:
            ms = (time.perf_counter() - start) * 1000
            print(f"{func.__name__} took {ms:.0f} ms")
    return wrapper

@timed
def aggregate(n):
    """Pretend to aggregate n readings."""
    time.sleep(0.05)
    return sum(range(n))

print(aggregate(1000))
print(aggregate.__name__, "|", aggregate.__doc__)`,
        },
        {
          title: 'A retry decorator with exponential backoff and jitter',
          lang: 'python',
          code: `import functools
import random
import time

class TransientError(Exception):
    """Errors worth retrying: timeouts, 503, 429..."""

def retry(times=3, base_delay=0.1, max_delay=2.0, retry_on=(TransientError, TimeoutError)):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except retry_on as err:
                    if attempt == times:
                        raise                     # give up: re-raise the last error
                    delay = min(max_delay, base_delay * 2 ** (attempt - 1))
                    delay += random.uniform(0, delay)      # jitter
                    print(f"attempt {attempt} failed ({err}); retrying in {delay:.2f}s")
                    time.sleep(delay)
        return wrapper
    return decorator

calls = {"n": 0}

@retry(times=4, base_delay=0.01)
def fetch_meter_reading(meter_id):
    calls["n"] += 1
    if calls["n"] < 3:                           # fail twice, then succeed
        raise TransientError("503 from BMS gateway")
    return {"meter": meter_id, "kwh": 1520.4}

print(fetch_meter_reading("m-1"), "after", calls["n"], "calls")

@retry(times=2, base_delay=0.01)
def always_down():
    raise TimeoutError("gateway timeout")

try:
    always_down()
except TimeoutError as err:
    print("gave up:", err)

@retry(times=5)
def bad_input():
    raise ValueError("not retried - a bug, not a blip")

try:
    bad_input()
except ValueError as err:
    print("no retry:", err)`,
        },
      ],
      output: `Block 1 prints \`aggregate took 50 ms\` (roughly) and then \`499500\`. Thanks to \`functools.wraps\`, the name and docstring are still \`aggregate | Pretend to aggregate n readings.\`.

Block 2: the first two calls raise \`TransientError\`, so you see two "attempt N failed ... retrying in X s" lines (the delays double and get random jitter), then \`{'meter': 'm-1', 'kwh': 1520.4} after 3 calls\`. \`always_down\` fails both attempts and the last \`TimeoutError\` is re-raised: \`gave up: gateway timeout\`. \`bad_input\` raises \`ValueError\`, which is not in \`retry_on\`, so it fails immediately without retrying.`,
      questions: [
        {
          q: 'What is a decorator?',
          a: 'A callable that takes a function and returns a replacement function, usually a wrapper that adds behaviour before/after the call. `@d` above `def f` is shorthand for `f = d(f)`.',
        },
        {
          q: 'Why use functools.wraps?',
          a: 'It copies `__name__`, `__doc__`, `__module__` and the wrapped signature (`__wrapped__`) onto the wrapper, so logs, debuggers, docs and frameworks like FastAPI and pytest still see the original function.',
        },
        {
          q: 'How do you write a decorator that takes arguments?',
          a: 'Add an outer function: `def retry(times): def decorator(func): @wraps(func) def wrapper(*a, **kw): ...; return wrapper; return decorator`. `@retry(times=3)` first calls `retry(3)`, which returns the decorator.',
        },
        {
          q: 'What should a production retry policy consider?',
          a: 'Retry only transient errors, cap attempts and total time, use exponential backoff with jitter, respect `Retry-After` headers, only retry idempotent operations (or use idempotency keys), and log each attempt.',
        },
      ],
      spoken: `"A decorator is a function that takes a function and returns a wrapped version, and the at-sign syntax just means f equals decorator of f. The wrapper accepts star-args and kwargs, does something before and after, and calls the original. I always use functools.wraps so names and docs survive. A typical one I write is retry: it takes arguments, so it has three levels, retries only transient errors like timeouts or 503s, backs off exponentially with jitter, and re-raises the last error. In production I'd often use tenacity for this."`,
      mistakes: [
        'Forgetting `return func(*args, **kwargs)` in the wrapper — the decorated function now returns `None`.',
        'Forgetting `@functools.wraps` — every function shows up as "wrapper".',
        'Retrying on every exception, including bugs like `ValueError` or `401 Unauthorized`.',
        'Retrying without backoff/jitter — a "thundering herd" hammers a struggling gateway.',
        'Follow-up trap: "In what order do stacked decorators apply?" Bottom-up when decorating (closest to `def` first), top-down when the call runs (outermost wrapper runs first).',
      ],
      takeaway: 'A decorator wraps a function to add behaviour; use `functools.wraps`, and make retries narrow, capped and backed off with jitter.',
    },
    {
      id: 'context-managers',
      title: 'Context Managers (with)',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'with guarantees setup and cleanup — files close, locks release, transactions commit or roll back — even when errors happen.',
      what: `A **context manager** is an object that does something when you **enter** a block and something when you **leave** it — no matter how you leave (normal end, \`return\`, or an exception).

You use it with the \`with\` statement:

\`\`\`python
with open("readings.csv", "w", encoding="utf-8") as f:
    f.write("device_id,value\\n")
# here f is closed automatically, even if write() raised
print(f.closed)   # True
\`\`\`

It replaces the \`try / finally: f.close()\` pattern. Common context managers: files (\`open\`), locks (\`threading.Lock\`), DB connections and transactions, HTTP clients (\`httpx.Client\`), temporary directories, and \`unittest.mock.patch\`.

#### Deeper version
- A class becomes a context manager by defining **\`__enter__\`** (its return value goes after \`as\`) and **\`__exit__(exc_type, exc, tb)\`**. If \`__exit__\` returns \`True\`, the exception is **swallowed** — rarely what you want.
- **\`@contextlib.contextmanager\`** turns a generator into a context manager: code before \`yield\` is setup, the yielded value is the \`as\` target, code after (in \`finally\`) is cleanup.
- **Multiple managers** in one statement: \`with open(a) as src, open(b, "w") as dst:\`.
- **\`contextlib.ExitStack\`** manages a dynamic number of resources (e.g. open N files).
- **\`contextlib.suppress(FileNotFoundError)\`** ignores one specific error.
- **Async:** \`async with\` uses \`__aenter__\`/\`__aexit__\` (e.g. \`httpx.AsyncClient\`, DB pools).
- Typical custom uses: timing a block, a DB transaction (commit on success, rollback on error), temporarily changing config, acquiring a distributed lock.`,
      why: `Leaked file handles, unreleased locks and half-committed transactions are classic production bugs in long-running ingestion services. \`with\` makes cleanup automatic and impossible to forget, which interviewers see as a sign of production-quality Python.`,
      analogy: `A context manager is a hotel room key card: checking in (enter) gives you the room; when you leave — happily, in a hurry, or because of a fire alarm (an exception) — checkout (exit) always happens and the room is cleaned.`,
      code: [
        {
          title: 'A transaction context manager (class) and a timer (generator)',
          lang: 'python',
          code: `import sqlite3
import time
from contextlib import contextmanager

class Transaction:
    def __init__(self, conn):
        self.conn = conn
    def __enter__(self):
        return self.conn.cursor()
    def __exit__(self, exc_type, exc, tb):
        if exc_type is None:
            self.conn.commit()
            print("commit")
        else:
            self.conn.rollback()
            print(f"rollback because {exc_type.__name__}")
        return False                     # don't swallow the exception

@contextmanager
def timer(label):
    start = time.perf_counter()
    try:
        yield                            # the with-block runs here
    finally:
        print(f"{label}: {time.perf_counter() - start:.3f}s")

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE readings (device TEXT, value REAL)")

with timer("good batch"), Transaction(conn) as cur:
    cur.executemany("INSERT INTO readings VALUES (?, ?)", [("t-1", 21.5), ("t-2", 22.0)])

try:
    with Transaction(conn) as cur:
        cur.execute("INSERT INTO readings VALUES (?, ?)", ("t-3", 23.0))
        raise ValueError("bad row in batch")
except ValueError:
    pass

print(conn.execute("SELECT COUNT(*) FROM readings").fetchone()[0])   # 2
conn.close()`,
        },
      ],
      output: `The first \`with\` inserts two rows; no error happens, so \`__exit__\` commits and prints \`commit\`, then the timer prints something like \`good batch: 0.000s\` (the timer is the outer manager, so it exits last).

The second block raises \`ValueError\` after inserting \`t-3\`. \`__exit__\` receives the exception, rolls back and prints \`rollback because ValueError\`, then returns \`False\` so the error still propagates (we catch it outside). The final count is \`2\` — the half-finished batch was undone.`,
      questions: [
        {
          q: 'What does the with statement guarantee?',
          a: 'That the context manager\'s `__exit__` runs when the block ends — normally, via `return`/`break`, or via an exception — so cleanup always happens.',
        },
        {
          q: 'How do you write your own context manager?',
          a: 'Either a class with `__enter__` and `__exit__`, or a generator function decorated with `@contextlib.contextmanager` that does setup, `yield`s, and cleans up in a `finally`.',
        },
        {
          q: 'What happens if `__exit__` returns True?',
          a: 'The exception raised inside the block is suppressed and execution continues after the `with`. Usually you return False/None so errors propagate.',
        },
      ],
      spoken: `"A context manager handles setup and cleanup around a block, and the with statement guarantees the cleanup runs even if an exception is raised. I use it for files, locks, HTTP clients and database transactions. To write one, I either implement enter and exit on a class — for example a transaction that commits on success and rolls back on error — or use contextlib's contextmanager decorator on a generator, with the cleanup in a finally block. For async resources there's async with."`,
      mistakes: [
        'Opening files without `with` and forgetting `close()` — leaked handles in long-running services.',
        'In a `@contextmanager` generator, not wrapping `yield` in `try/finally` — cleanup is skipped when the block raises.',
        'Returning `True` from `__exit__` by accident and silently swallowing errors.',
        'Using a resource after the `with` block ends (e.g. reading a closed file).',
        'Follow-up trap: "Is `with` only for files?" No — any object with `__enter__`/`__exit__`: locks, connections, patches, temp dirs, timers.',
      ],
      takeaway: '`with` = guaranteed cleanup; write your own with `__enter__/__exit__` or `@contextmanager` + `try/finally`.',
    },
    {
      id: 'type-hints-pydantic',
      title: 'Type Hints, mypy & Pydantic Validation',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Type hints document and check types like TypeScript (but are not enforced at runtime); Pydantic validates real data at runtime.',
      what: `**Type hints** are optional labels that say what type a variable, parameter or return value should have:

\`def average(values: list[float]) -> float:\`

Python itself **ignores** them at runtime — passing a string will not stop the program. They are for **people, editors and type checkers** like **mypy** or **pyright**, which read your code and report mistakes before you run it. Think of it as TypeScript, but optional and not compiled away.

Common hints: \`int\`, \`str\`, \`list[str]\`, \`dict[str, float]\`, \`tuple[str, int]\`, \`X | None\` (may be None, 3.10+; older: \`Optional[X]\`), \`Literal["C", "F"]\`, \`Callable[[int], str]\`, \`Iterator[dict]\`, \`Any\`.

**Pydantic** is a library that uses those same hints to **validate and convert data at runtime**. You define a model; when you create it from a dict or JSON, Pydantic checks every field, converts where safe (\`"21.5"\` → \`21.5\`, ISO string → \`datetime\`), and raises a clear \`ValidationError\` listing every problem. FastAPI uses Pydantic for request and response bodies.

#### Deeper version
- \`list[int]\`, \`dict[str, int]\` work from 3.9; \`int | None\` from 3.10 (or with \`from __future__ import annotations\`). Older code uses \`typing.List\`, \`Optional\`.
- **TypedDict** types a dict shape (like a TS interface for dicts). **Protocol** describes "anything with these methods" (structural typing, like TS interfaces). **TypeVar / generics** (\`def first[T](xs: list[T]) -> T\` in 3.12 syntax).
- Run **mypy** or **pyright** in CI; use **ruff** for linting. Gradual typing: start with public functions.
- **Pydantic v2** (2023+, core rewritten in Rust) API: \`model_validate(dict)\`, \`model_validate_json(str)\`, \`model_dump()\`, \`model_dump_json()\`, \`Field(gt=0, le=100)\`, \`@field_validator\`, \`@model_validator\`. v1 used \`parse_obj\`, \`.dict()\`, \`@validator\` — interview answers should use v2 names.
- **Strict vs lax:** by default Pydantic coerces compatible types; \`ConfigDict(strict=True)\` or \`StrictFloat\` disables coercion. \`extra="forbid"\` rejects unknown fields.
- **pydantic-settings** loads typed config from environment variables (see the config topic).
- Validate at **boundaries** (device payloads, API input, files from partners); inside the system, trusted dataclasses are fine.`,
      why: `Sensor payloads and partner APIs (BMS, IWMS like Planon) send messy JSON: numbers as strings, missing fields, wrong units, timestamps without zones. Pydantic turns that into trusted, typed objects or a precise error you can send to a dead-letter queue. Type hints plus mypy catch bugs early and make a shared codebase readable — like TypeScript did for your JS.`,
      analogy: `Type hints are labels on moving boxes ("KITCHEN — fragile"): they help everyone, but nobody stops you putting books in the box. Pydantic is the warehouse inspector who opens every box at the door, re-packs what can be fixed and rejects what can't, with a written report.`,
      code: [
        {
          title: 'Type hints (checked by mypy, ignored at runtime)',
          lang: 'python',
          code: `from __future__ import annotations      # lets 3.9 accept "float | None" in hints
from typing import Iterator, Literal, TypedDict

class ReadingDict(TypedDict):
    device_id: str
    value: float | None

Unit = Literal["C", "F"]

def to_unit(celsius: float, unit: Unit = "C") -> float:
    return celsius if unit == "C" else celsius * 9 / 5 + 32

def valid_values(rows: list[ReadingDict]) -> Iterator[float]:
    for r in rows:
        if r["value"] is not None:
            yield r["value"]

rows: list[ReadingDict] = [{"device_id": "t-1", "value": 21.0}, {"device_id": "t-2", "value": None}]
print([to_unit(v, "F") for v in valid_values(rows)])
print(to_unit("oops", "C"))   # runs fine! hints aren't enforced; mypy would flag this
print(to_unit.__annotations__["unit"])`,
        },
        {
          title: 'Pydantic v2: validate a device payload',
          lang: 'python',
          code: `from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, ValidationError, field_validator

class SensorReading(BaseModel):
    model_config = ConfigDict(extra="forbid")      # unknown fields are errors

    device_id: str = Field(min_length=1)
    metric: Literal["temperature", "humidity", "co2"]
    value: float
    ts: datetime                                    # ISO strings are parsed

    @field_validator("ts")
    @classmethod
    def must_have_timezone(cls, v: datetime) -> datetime:
        if v.tzinfo is None:
            raise ValueError("timestamp must include a timezone, e.g. Z or +05:30")
        return v

ok = SensorReading.model_validate_json(
    '{"device_id": "t-07", "metric": "temperature", "value": "21.5", "ts": "2026-03-01T09:30:00Z"}'
)
print(ok.value, type(ok.value).__name__, ok.ts.isoformat())
print(ok.model_dump(mode="json"))

try:
    SensorReading.model_validate({"device_id": "", "metric": "temp", "value": "hot",
                                  "ts": "2026-03-01T09:30:00", "floor": 3})
except ValidationError as err:
    print(err.error_count(), "errors")
    for e in err.errors():
        print(" ", e["loc"], "-", e["msg"])`,
        },
      ],
      output: `Block 1 prints \`[69.8]\` (the None value is skipped). \`to_unit("oops", "C")\` just returns \`'oops'\` — Python does not enforce hints; only a type checker like mypy would report it. The annotation is stored as text (\`Unit\`) because of the \`__future__\` import.

Block 2 (needs \`pip install pydantic\`): the string \`"21.5"\` is converted to the float \`21.5\`, and the ISO timestamp with \`Z\` becomes an aware datetime: \`21.5 float 2026-03-01T09:30:00+00:00\`. \`model_dump(mode="json")\` gives a JSON-safe dict. The bad payload reports \`5 errors\`: empty \`device_id\`, \`metric\` not one of the allowed literals, \`value\` not a number, the timestamp without a timezone, and the extra \`floor\` field.`,
      questions: [
        {
          q: 'Does Python enforce type hints at runtime?',
          a: 'No. They are stored in `__annotations__` but ignored by the interpreter. Static checkers (mypy, pyright) enforce them before running; libraries like Pydantic and FastAPI read them to validate at runtime.',
        },
        {
          q: 'Why use Pydantic?',
          a: 'To validate and parse untrusted data into typed objects with clear errors: type coercion, constraints (`Field(gt=0)`), custom validators, nested models and JSON serialisation. It is the foundation of FastAPI and pydantic-settings.',
        },
        {
          q: 'What changed in Pydantic v2?',
          a: 'The core was rewritten in Rust (much faster) and the API was renamed: `model_validate`, `model_dump`, `model_dump_json`, `field_validator`, `model_config = ConfigDict(...)` instead of `parse_obj`, `.dict()`, `@validator`, `class Config`.',
        },
        {
          q: 'What is `Optional[int]`?',
          a: 'It means `int | None` — the value may be None. It does not mean the parameter is optional; that is decided by having a default value.',
        },
      ],
      spoken: `"Type hints in Python are like TypeScript annotations, except they're not enforced at runtime — I run mypy or pyright in CI to catch mistakes, and they make the code self-documenting. For data coming from outside, like device payloads or API requests, I use Pydantic v2 models: they validate and coerce fields, for example turning an ISO string into a timezone-aware datetime, apply constraints, and give a clear list of errors I can log or send to a dead-letter queue. FastAPI uses the same models for requests and responses."`,
      mistakes: [
        'Believing hints protect you at runtime — they do not, without Pydantic or a similar library.',
        'Using Pydantic v1 syntax (`.dict()`, `parse_obj`, `@validator`) in a v2 codebase — deprecated warnings or errors.',
        'Letting lax coercion hide bad data (e.g. `"1"` accepted as `True` for a bool). Use strict types where it matters.',
        'Accepting naive timestamps from devices. Validate that a timezone is present (or define the source zone explicitly).',
        'Follow-up trap: "Is `Optional` the same as having a default?" No. `x: Optional[int]` without a default is still required — it just may be None.',
      ],
      takeaway: 'Hints are for humans and type checkers; Pydantic enforces them on real data at the system boundary.',
    },
    {
      id: 'stdlib-power-tools',
      title: 'Standard Library Power Tools: collections, itertools, functools, pathlib',
      level: 'intermediate',
      priority: 'good',
      frequency: 'common',
      summary: 'Counter, defaultdict, deque, groupby, lru_cache and pathlib solve common interview and data tasks in one line.',
      what: `Python ships with "batteries included". A few modules solve most everyday data problems without installing anything:

- **collections.Counter** — counts things: \`Counter(device_ids).most_common(3)\`.
- **collections.defaultdict** — a dict that creates a default value for missing keys (\`defaultdict(list)\` for grouping).
- **collections.deque** — a double-ended queue with fast add/remove at both ends; \`deque(maxlen=60)\` keeps only the last 60 items (a rolling window).
- **itertools** — lazy building blocks: \`islice\` (take N), \`chain\` (join iterables), \`groupby\` (group **consecutive** items), \`pairwise\` (3.10+; neighbours), \`batched\` (3.12+; chunks), \`product\`, \`combinations\`.
- **functools** — \`lru_cache\`/\`cache\` (memoise), \`partial\` (pre-fill arguments), \`reduce\`.
- **pathlib.Path** — object-style file paths: \`Path("data") / "2026" / "readings.csv"\`, \`.exists()\`, \`.glob("*.csv")\`, \`.read_text()\`.
- **statistics** — \`mean\`, \`median\`, \`stdev\`, \`quantiles\`.

#### Deeper version
- \`itertools.groupby\` only groups **adjacent** equal keys — sort by the same key first, or you get repeated groups.
- \`heapq.nlargest(k, items, key=...)\` is O(n log k) — better than sorting everything for "top 5 meters by consumption".
- \`bisect\` does binary search on sorted lists (e.g. find the tariff band for a timestamp).
- \`lru_cache\` needs hashable arguments and caches forever per process — do not use it for data that changes (or set \`maxsize\` and clear it).
- \`deque(maxlen=n)\` is a perfect fixed-size buffer for a moving average on a live stream.
- \`operator.itemgetter("ts")\` is a faster, clearer \`key=\` than a lambda.
- \`pathlib\` works the same on Windows and Linux; prefer it to string concatenation of paths.`,
      why: `Interview coding tasks (count events, top-k, group, sliding window, dedupe) map directly onto these tools, and using them shows you know idiomatic Python. In real pipelines they replace dozens of lines of manual loops.`,
      analogy: `The standard library is a well-stocked toolbox that came with the house. Before buying a new power drill (a third-party package), check the box — the right screwdriver is probably already there.`,
      code: [
        {
          title: 'Counting, grouping, rolling windows and top-k',
          lang: 'python',
          code: `from collections import Counter, deque
from itertools import groupby, islice
from operator import itemgetter
from statistics import mean
from functools import lru_cache
from pathlib import Path
import heapq

events = ["door", "motion", "door", "co2_high", "motion", "door"]
print(Counter(events).most_common(2))                 # [('door', 3), ('motion', 2)]

readings = [
    {"device": "t-2", "value": 22.0}, {"device": "t-1", "value": 21.0},
    {"device": "t-2", "value": 23.0}, {"device": "t-1", "value": 20.0},
]
readings.sort(key=itemgetter("device"))               # groupby needs sorted input!
for device, rows in groupby(readings, key=itemgetter("device")):
    print(device, mean(r["value"] for r in rows))

window = deque(maxlen=3)                              # rolling buffer
for v in [20, 21, 22, 30, 31]:
    window.append(v)
    print(f"{v} -> avg of last {len(window)}: {mean(window):.1f}")

meters = {"m-1": 1520, "m-2": 980, "m-3": 2210, "m-4": 400}
print(heapq.nlargest(2, meters.items(), key=itemgetter(1)))

@lru_cache(maxsize=128)
def site_timezone(site_id):
    print("  (looking up", site_id, ")")              # pretend this is slow
    return {"BLR-01": "Asia/Kolkata", "AMS-02": "Europe/Amsterdam"}[site_id]

site_timezone("BLR-01"); site_timezone("BLR-01")
print(site_timezone.cache_info().hits)                # 1

p = Path("data") / "BLR-01" / "2026-03-01.csv"
print(p.name, p.suffix, p.parent, p.stem)
print(list(islice(range(100), 3)))`,
        },
      ],
      output: `It prints \`[('door', 3), ('motion', 2)]\`; then after sorting, \`t-1 20.5\` and \`t-2 22.5\`. The rolling window prints averages over at most 3 values: \`20.0\`, \`20.5\`, \`21.0\`, \`24.3\`, \`27.7\` — a spike shows up smoothly. \`nlargest\` gives \`[('m-3', 2210), ('m-1', 1520)]\`. The cached function prints its "looking up" line only once and reports \`1\` cache hit. The path parts are \`2026-03-01.csv .csv data/BLR-01 2026-03-01\`, and \`islice\` gives \`[0, 1, 2]\`.`,
      questions: [
        {
          q: 'How do you count occurrences of items in a list?',
          a: '`collections.Counter(items)`; `.most_common(n)` returns the top n as (item, count) pairs.',
        },
        {
          q: 'What is the gotcha with itertools.groupby?',
          a: 'It groups only consecutive items with the same key, so you must sort by that key first. (Unlike SQL GROUP BY or pandas groupby.)',
        },
        {
          q: 'How would you keep a moving average over the last N readings of a stream?',
          a: 'Use `collections.deque(maxlen=N)`: append each reading (old ones drop automatically) and compute the mean, or keep a running sum and subtract the dropped value for O(1) updates.',
        },
        {
          q: 'What does lru_cache do and when is it dangerous?',
          a: 'It memoises a function\'s results by its (hashable) arguments. Dangerous for data that changes (stale results), for unbounded inputs (memory growth without maxsize), and for methods (it keeps `self` alive).',
        },
      ],
      spoken: `"Before reaching for a library I check the standard library. Counter for counting events, defaultdict for grouping, deque with maxlen as a rolling buffer for moving averages on a live sensor stream, heapq.nlargest for top-k meters, itertools for lazy slicing and batching, lru_cache for memoising lookups, and pathlib for file paths. The gotcha I always mention is that itertools.groupby only groups adjacent items, so I sort first."`,
      mistakes: [
        'Using `itertools.groupby` on unsorted data and getting the same key several times.',
        'Sorting a million items to get the top 5 instead of `heapq.nlargest`.',
        'Building paths with string concatenation and `"/"` — breaks on Windows; use `pathlib`.',
        'Caching with `lru_cache` on functions whose answer changes over time.',
        'Follow-up trap: "Counter vs dict counting?" Counter supports `most_common`, arithmetic (`c1 + c2`, `c1 - c2`) and returns 0 for missing keys instead of raising KeyError.',
      ],
      takeaway: 'Counter, defaultdict, deque, heapq, itertools, lru_cache and pathlib turn common data tasks into one-liners.',
    },
    {
      id: 'file-io-json-csv',
      title: 'File I/O, JSON & CSV',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'open() with a with-block, json.loads/dumps for JSON, csv.DictReader/DictWriter for CSV, JSON Lines for streams.',
      what: `**Files:** \`open(path, mode, encoding="utf-8")\` inside \`with\`. Modes: \`"r"\` read (default), \`"w"\` write (overwrites!), \`"a"\` append, \`"rb"/"wb"\` binary. Read all with \`f.read()\`, or loop \`for line in f:\` to read line by line.

**JSON** (the \`json\` module):
- \`json.loads(text)\` → Python objects (s = "string"). \`json.load(f)\` reads from a file.
- \`json.dumps(obj)\` → text. \`json.dump(obj, f)\` writes to a file. \`indent=2\` for pretty output.
- Mapping: JSON object ↔ dict, array ↔ list, null ↔ None, true/false ↔ True/False.

**CSV** (the \`csv\` module): \`csv.DictReader(f)\` gives each row as a dict keyed by the header; \`csv.DictWriter\` writes dicts. Always open CSV files with \`newline=""\`. **All CSV values come back as strings** — convert them yourself.

#### Deeper version
- **Encoding:** always pass \`encoding="utf-8"\`; the default depends on the OS (Windows may not be UTF-8). Files from Excel may start with a BOM — use \`"utf-8-sig"\`.
- **JSON Lines** (\`.jsonl\`, one JSON object per line) is the standard for streaming logs and sensor dumps: you can append and read line by line without parsing a giant array. Spark and Databricks read it natively.
- **json.dumps can't handle** \`datetime\`, \`Decimal\`, \`set\` or dataclasses → \`TypeError: Object of type datetime is not JSON serializable\`. Use \`default=str\`, convert to ISO strings yourself, or use Pydantic's \`model_dump_json\`.
- **Atomic writes:** write to a temp file and \`os.replace(tmp, final)\` so readers never see a half-written file.
- **Floats:** JSON numbers become Python \`float\` — money/energy billing may need \`Decimal\` (\`parse_float=Decimal\`).
- **Large files:** stream line by line; for big tabular data prefer **Parquet** (columnar, compressed, typed) via pandas/pyarrow — the format a lakehouse (Delta Lake) is built on.
- **Cloud storage:** on Databricks you read files from cloud storage or Unity Catalog **volumes** (paths like \`/Volumes/catalog/schema/volume/file.csv\`) — plain \`open()\` works on volume paths, but large data should be read with Spark.`,
      why: `A huge part of data engineering is moving files: CSV exports from a BMS, JSON payloads from IoT gateways, JSON-lines logs, config files. Knowing how to stream them safely, handle encodings and datetimes, and write atomically prevents corrupted data and crashes.`,
      analogy: `\`json.loads\` is a translator who turns a letter written in "JSON language" into Python objects you can work with; \`json.dumps\` translates back. CSV is a spreadsheet saved as plain text — the translator gives you every cell as a word (string), and you decide which ones are numbers.`,
      code: [
        {
          title: 'JSON, JSON Lines and datetime serialisation',
          lang: 'python',
          code: `import json
import os
import tempfile
from datetime import datetime, timezone

payload = '{"device": "t-07", "value": 21.5, "ok": true, "unit": null}'
data = json.loads(payload)                       # str -> dict
print(data, type(data["ok"]).__name__, data["unit"])

reading = {"device": "t-07", "value": 21.5, "ts": datetime(2026, 3, 1, 9, 30, tzinfo=timezone.utc)}
try:
    json.dumps(reading)
except TypeError as err:
    print("TypeError:", err)
print(json.dumps(reading, default=lambda o: o.isoformat()))   # datetime -> ISO 8601

# JSON Lines: append one object per line, read back line by line
path = os.path.join(tempfile.gettempdir(), "readings_demo.jsonl")
with open(path, "w", encoding="utf-8") as f:
    for i in range(3):
        f.write(json.dumps({"device": f"t-{i}", "value": 20 + i}) + "\\n")

with open(path, encoding="utf-8") as f:
    total = sum(json.loads(line)["value"] for line in f)   # streams
print("total:", total)

# atomic write: readers never see a half-written file
final = os.path.join(tempfile.gettempdir(), "site_config.json")
tmp = final + ".tmp"
with open(tmp, "w", encoding="utf-8") as f:
    json.dump({"site": "BLR-01", "tz": "Asia/Kolkata"}, f, indent=2)
os.replace(tmp, final)
print(open(final, encoding="utf-8").read().splitlines()[1].strip())`,
        },
        {
          title: 'CSV read/write with DictReader and DictWriter',
          lang: 'python',
          code: `import csv
import io

raw = io.StringIO(                 # pretend this is a file from the BMS export
    "device_id,ts,value\\n"
    "t-1,2026-03-01T09:00:00Z,21.5\\n"
    "t-1,2026-03-01T09:15:00Z,\\n"
    "t-2,2026-03-01T09:00:00Z,19.0\\n"
)
rows = list(csv.DictReader(raw))
print(rows[0])                     # every value is a str
clean = [{**r, "value": float(r["value"])} for r in rows if r["value"]]
print(len(rows), "rows ->", len(clean), "clean")

out = io.StringIO()
writer = csv.DictWriter(out, fieldnames=["device_id", "value"], extrasaction="ignore")
writer.writeheader()
writer.writerows(clean)
print(out.getvalue())`,
        },
      ],
      output: `Block 1: \`json.loads\` gives \`{'device': 't-07', 'value': 21.5, 'ok': True, 'unit': None}\` — \`true\` became \`True\` and \`null\` became \`None\`. Dumping the datetime fails with \`TypeError: Object of type datetime is not JSON serializable\`; with \`default=\` it becomes \`"2026-03-01T09:30:00+00:00"\`. The JSON-lines file is read line by line and prints \`total: 63\`. The atomic write prints the first key line \`"site": "BLR-01",\`.

Block 2: the first row prints as \`{'device_id': 't-1', 'ts': '2026-03-01T09:00:00Z', 'value': '21.5'}\` (all strings). One row has an empty value, so \`3 rows -> 2 clean\`. The writer outputs a CSV with header \`device_id,value\` and two rows (\`ts\` is dropped by \`extrasaction="ignore"\`).`,
      questions: [
        {
          q: 'json.load vs json.loads?',
          a: '`json.loads` parses a string (the "s" is for string); `json.load` reads from a file object. Same for `dumps` (to string) and `dump` (to file).',
        },
        {
          q: 'How do you serialise a datetime to JSON?',
          a: 'Convert it to an ISO 8601 string (`dt.isoformat()`), either manually or via `json.dumps(obj, default=...)`. Store UTC with an offset (`+00:00` or `Z`). Pydantic\'s `model_dump_json` does this automatically.',
        },
        {
          q: 'What is JSON Lines and why is it used for logs and sensor data?',
          a: 'One JSON object per line. Files can be appended to and processed line by line (streaming), a corrupt line doesn\'t break the whole file, and Spark/BigQuery/Databricks read it natively.',
        },
        {
          q: 'Why open CSV files with `newline=""`?',
          a: 'The csv module handles line endings itself; without `newline=""` you can get extra blank rows on Windows or mis-parse quoted fields that contain newlines.',
        },
      ],
      spoken: `"I always open files in a with block and pass encoding utf-8. For JSON I use json.loads and dumps — the S versions work on strings — and I remember that datetimes aren't serializable, so I convert them to ISO 8601 in UTC. For streams and logs I prefer JSON Lines, one object per line, so I can process them line by line. For CSV I use DictReader with newline equals empty string, and remember every value is a string. For big tabular data I'd switch to Parquet, and I write files atomically with a temp file and os.replace."`,
      mistakes: [
        'Opening with `"w"` when you meant `"a"` — it silently erases the file.',
        'Forgetting that CSV values are strings, then comparing `"9" > "10"` (True, string comparison).',
        'Reading a 10 GB JSON array with `json.load` — it must load everything. Use JSON Lines or a streaming parser.',
        'Relying on the OS default encoding.',
        'Follow-up trap: "Is JSON key order preserved?" When loading into a dict, yes (dicts keep insertion order), but JSON itself says objects are unordered — never depend on it across systems.',
      ],
      takeaway: 'with + utf-8, json.loads/dumps (ISO dates), DictReader with newline="", JSON Lines for streams, atomic writes for safety.',
    },
  ],
  rapidFire: [
    { q: 'Python version of `null`?', a: '`None` — a single object; check it with `is None`.' },
  ],
};
