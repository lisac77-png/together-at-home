
import { useState } from "react";

type Task = {
  id: number;
  title: string;
  person: string;
  points: number;
  done: boolean;
};

export default function App() {
  const [tab, setTab] = useState("Today");

  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, title: "Unload dishwasher", person: "You", points: 5, done: false },
    { id: 2, title: "Take out garbage", person: "Husband", points: 5, done: false },
    { id: 3, title: "Complete laundry", person: "You", points: 15, done: false },
    { id: 4, title: "Vacuum living room", person: "Husband", points: 10, done: false },
    { id: 5, title: "Clean bathrooms", person: "Husband", points: 15, done: false }
  ]);

  const [newTask, setNewTask] = useState("");
  const [youPoints, setYouPoints] = useState(0);
  const [husbandPoints, setHusbandPoints] = useState(0);

  const completed = tasks.filter(t => t.done).length;

  function completeTask(task: Task) {
    if (task.done) return;

    setTasks(old =>
      old.map(t => t.id === task.id ? { ...t, done: true } : t)
    );

    if (task.person === "You") {
      setYouPoints(p => p + task.points);
    } else {
      setHusbandPoints(p => p + task.points);
    }
  }

  function addTask() {
    if (!newTask.trim()) return;

    setTasks(old => [
      ...old,
      {
        id: Date.now(),
        title: newTask.trim(),
        person: "You",
        points: 5,
        done: false
      }
    ]);

    setNewTask("");
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <div className="brand">TOGETHER AT HOME</div>
          <h1>Our Home ❤️</h1>
          <p>Two people. One shared plan.</p>
        </div>
        <div className="home-icon">🏡</div>
      </header>

      <main>
        <section className="welcome">
          <h2>Welcome home!</h2>
          <p>A little teamwork makes a happy home.</p>
        </section>

        <section className="score-grid">
          <div className="score-card">
            <span>Your points</span>
            <strong>{youPoints} ⭐</strong>
          </div>
          <div className="score-card">
            <span>Husband's points</span>
            <strong>{husbandPoints} ⭐</strong>
          </div>
        </section>

        <section className="progress-card">
          <div className="section-heading">
            <h3>Household progress</h3>
            <span>{completed}/{tasks.length} completed</span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${tasks.length ? completed / tasks.length * 100 : 0}%`
              }}
            />
          </div>
        </section>

        <nav className="navigation">
          {["Today", "Calendar", "Rewards", "Inventory"].map(item => (
            <button
              key={item}
              className={tab === item ? "nav-button active" : "nav-button"}
              onClick={() => setTab(item)}
            >
              {item === "Today" && "✓"}
              {item === "Calendar" && "▦"}
              {item === "Rewards" && "★"}
              {item === "Inventory" && "⌂"}
              <span>{item}</span>
            </button>
          ))}
        </nav>

        {tab === "Today" && (
          <section className="content-card">
            <h2>Today's chores</h2>
            <p className="muted">Working together, one task at a time.</p>

            {tasks.map(task => (
              <div className="task-row" key={task.id}>
                <button
                  className={task.done ? "check done" : "check"}
                  onClick={() => completeTask(task)}
                  disabled={task.done}
                >
                  {task.done ? "✓" : ""}
                </button>

                <div className="task-info">
                  <strong className={task.done ? "finished" : ""}>
                    {task.title}
                  </strong>
                  <small>{task.person} · {task.points} points</small>
                </div>

                <span className="task-status">
                  {task.done ? "Done" : "To do"}
                </span>
              </div>
            ))}

            <div className="add-task">
              <h3>Add a household chore</h3>
              <input
                value={newTask}
                onChange={e => setNewTask(e.target.value)}
                placeholder="Enter a new chore..."
              />
              <button className="primary-button" onClick={addTask}>
                + Add chore
              </button>
            </div>
          </section>
        )}

        {tab === "Calendar" && (
          <section className="content-card">
            <h2>Our calendar 📅</h2>
            <p>Household schedule</p>
            {["Monday – Kitchen tidy", "Wednesday – Garbage and recycling",
              "Thursday – Laundry", "Saturday – Bathrooms and floors",
              "Sunday – Weekly household check-in"].map(day => (
                <div className="simple-row" key={day}>{day}</div>
              ))}
            <p className="muted">Calendar integration coming next.</p>
          </section>
        )}

        {tab === "Rewards" && (
          <section className="content-card">
            <h2>Our reward shop 🎁</h2>
            {[
              ["Choose movie night", 50],
              ["Choose takeout", 100],
              ["Date night", 150],
              ["Afternoon off chores", 200]
            ].map(([name, cost]) => (
              <div className="simple-row" key={name}>
                <strong>{name}</strong>
                <span>{cost} points</span>
              </div>
            ))}
            <p className="muted">Rewards are agreed together.</p>
          </section>
        )}

        {tab === "Inventory" && (
          <section className="content-card">
            <h2>Household inventory 🛒</h2>
            {[
              "Laundry detergent",
              "Dishwasher tablets",
              "Paper towels",
              "Garbage bags",
              "Light bulbs",
              "Water filters"
            ].map(item => (
              <div className="simple-row" key={item}>
                {item}
                <span>In stock</span>
              </div>
            ))}
            <p className="muted">Shared shopping lists coming next.</p>
          </section>
        )}

        <footer>
          <p>Made with ❤️ for our home.</p>
          <small>Together at Home</small>
        </footer>
      </main>
    </div>
  );
}
