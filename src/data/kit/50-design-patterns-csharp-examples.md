---
title: Design patterns with C# examples and analogies
group: Core .NET, cloud and architecture (Q&A)
summary: Factory, Singleton, Strategy, Repository, Abstract Factory and Onion architecture, each with an everyday analogy and a complete C# example.
---

A walkthrough in the author's own notes: each pattern has a real-world analogy, a small C# program, and where it is used. For short question-and-answer versions, see [Design patterns Q&A](/kit/35-design-patterns-qa) and [SOLID](/kit/34-solid).

### Factory Design Pattern

- Notification System, which sends messages via Email, SMS, or Push Notification.
- Imagine you are building an app, and depending on user preference, you want to send them a notification via: Email, SMS, Push
- You don’t want your main program to know the details of how each notification works — just tell it to "send notification".

- Define the Notification Interface

```csharp
public interface INotification
{
    void Send(string message);
}
```

- Concrete Classes for Each Notification Type

```csharp
public class EmailNotification : INotification
{
    public void Send(string message)
    {
        Console.WriteLine("Sending Email: " + message);
    }
}
```

```csharp
public class SMSNotification : INotification
{
    public void Send(string message)
    {
        Console.WriteLine("Sending SMS: " + message);
    }
}
```

```csharp
public class PushNotification : INotification
{
    public void Send(string message)
    {
        Console.WriteLine("Sending Push Notification: " + message);
    }
}
```

- Create the Factory Class

```csharp
public class NotificationFactory
{
    public INotification GetNotification(string type)
    {
        switch (type.ToLower())
        {
            case "email":
                return new EmailNotification();
            case "sms":
                return new SMSNotification();
            case "push":
                return new PushNotification();
            default:
                throw new ArgumentException("Invalid notification type.");
        }
    }
}
```

- Use the Factory in Your Application

```csharp
class Program
{
    static void Main(string[] args)
    {
        NotificationFactory factory = new NotificationFactory();

        Console.WriteLine("Enter notification type (email, sms, push):");
        string input = Console.ReadLine();

        INotification notification = factory.GetNotification(input);
        notification.Send("Welcome to Factory Pattern in C#!");
    }
}
```

- Your app can easily support new notification types (e.g., WhatsApp) without touching the main code.
- The main app doesn’t need to know how the messages are sent — it just uses the interface.
- Clean, extensible, and open to extension but closed to modification (SOLID principle).

### Singleton Design Pattern (Creational DP)
- Singleton Design Pattern ensures that a class has only one instance and provides a global point of access to it.
- Real Analogy: President of a Country
- Think of a president of a country: There’s only one president at a time, Everyone refers to the same president, You can’t just “create” a new president from code — there’s a fixed way to get the current one.
- Similarly, in software, sometimes you want only one object, like: A single Logger, A single Database Connection, A single Configuration Manager, A single Printer Spooler

- Logger (one global logging instance)

- Create a Singleton Class

```csharp
public sealed class Logger
{
    private static Logger _instance;
    private static readonly object _lock = new object();

    // Private constructor: prevents outside instantiation
    private Logger() { }

    // Public method to get the single instance
    public static Logger GetInstance()
    {
        // Thread-safe lazy instantiation
        if (_instance == null)
        {
            lock (_lock)
            {
                if (_instance == null)
                {
                    _instance = new Logger();
                }
            }
        }
        return _instance;
    }

    public void Log(string message)
    {
        Console.WriteLine($"[LOG] {message}");
    }
}
```

- Usage in Program
```csharp
class Program
{
    static void Main(string[] args)
    {
        Logger logger1 = Logger.GetInstance();
        Logger logger2 = Logger.GetInstance();

        logger1.Log("Starting application...");
        logger2.Log("Application running...");

        Console.WriteLine(Object.ReferenceEquals(logger1, logger2)); // True
    }
}
```

--- Both logger1 and logger2 point to the same object — only one logger exists.

- Where to Use Singleton in Real Apps = Logging Service, Configuration Reader, Caching, Database Connection Pool, App Settings (e.g., from config file)

### Strategy Design Pattern
- Navigation App (Google Maps)
- You can choose different routes based on: Driving, Walking, Cycling, Public Transport
- The core logic (calculating a route) stays the same, but the algorithm changes based on the mode of travel.

- Strategy Interface

```csharp
public interface IRouteStrategy
{
    void BuildRoute(string start, string end);
}
```

- Concrete Strategies

```csharp
public class DrivingStrategy : IRouteStrategy
{
    public void BuildRoute(string start, string end)
    {
        Console.WriteLine($"Calculating driving route from {start} to {end}...");
    }
}
```

```csharp
public class WalkingStrategy : IRouteStrategy
{
    public void BuildRoute(string start, string end)
    {
        Console.WriteLine($"Calculating walking route from {start} to {end}...");
    }
}
```

```csharp
public class CyclingStrategy : IRouteStrategy
{
    public void BuildRoute(string start, string end)
    {
        Console.WriteLine($"Calculating cycling route from {start} to {end}...");
    }
}
```

- Context Class

```csharp
public class NavigationContext
{
    private IRouteStrategy _routeStrategy;

    public void SetStrategy(IRouteStrategy strategy)
    {
        _routeStrategy = strategy;
    }

    public void Navigate(string start, string end)
    {
        if (_routeStrategy == null)
        {
            Console.WriteLine("No strategy set.");
            return;
        }
        _routeStrategy.BuildRoute(start, end);
    }
}
```

- Client Code

```csharp
class Program
{
    static void Main(string[] args)
    {
        NavigationContext navigator = new NavigationContext();

        // User chooses Driving
        navigator.SetStrategy(new DrivingStrategy());
        navigator.Navigate("Home", "Office");

        // Now user chooses Walking
        navigator.SetStrategy(new WalkingStrategy());
        navigator.Navigate("Home", "Park");

        // User chooses Cycling
        navigator.SetStrategy(new CyclingStrategy());
        navigator.Navigate("Home", "Gym");
    }
}
```

- Use cases - Payment methods (Credit Card, UPI, PayPal — all are different strategies.), Email/password, OAuth, biometric.
- Open/Closed Principle: Add new strategies without changing existing code.
- Interchangeable Algorithms: Swap logic easily at runtime.
- Clean Separation of Concerns: Keeps behavior isolated.

If you're creating different kinds of objects → Factory is the right choice.

If you're changing behavior at runtime → go with Strategy.

### Repository Design Pattern
- Repository Pattern acts as a mediator between the business logic and the data access layer.
- It abstracts the database queries and provides a clean interface to perform CRUD operations.
- Analogy - Library Book Catalog
- The library staff (business logic) wants to get books, add books, or remove them.
- But they don’t interact directly with book storage shelves (database).
- Instead, they go to the library catalog (Repository) that manages the book list.

Student Management System.

- Student Entity

```csharp
public class Student
{
    public int Id { get; set; }
    public string Name { get; set; }
}
```

- IRepository Interface

```csharp
public interface IRepository<T>
{
    IEnumerable<T> GetAll();
    T GetById(int id);
    void Add(T entity);
    void Delete(int id);
}
```

- StudentRepository (In-memory for simplicity)

```csharp
public class StudentRepository : IRepository<Student>
{
    private readonly List<Student> _students = new List<Student>();

    public IEnumerable<Student> GetAll()
    {
        return _students;
    }

    public Student GetById(int id)
    {
        return _students.FirstOrDefault(s => s.Id == id);
    }

    public void Add(Student student)
    {
        _students.Add(student);
    }

    public void Delete(int id)
    {
        var student = GetById(id);
        if (student != null)
            _students.Remove(student);
    }
}
```

- Business Logic Using Repository

```csharp
class Program
{
    static void Main(string[] args)
    {
        IRepository<Student> studentRepo = new StudentRepository();

        studentRepo.Add(new Student { Id = 1, Name = "Alice" });
        studentRepo.Add(new Student { Id = 2, Name = "Bob" });

        Console.WriteLine("All Students:");
        foreach (var student in studentRepo.GetAll())
        {
            Console.WriteLine($"{student.Id} - {student.Name}");
        }

        var student1 = studentRepo.GetById(1);
        Console.WriteLine($"Fetched by ID: {student1.Name}");

        studentRepo.Delete(2);
        Console.WriteLine("After deletion:");
        foreach (var student in studentRepo.GetAll())
        {
            Console.WriteLine($"{student.Id} - {student.Name}");
        }
    }
}
```

- Abstraction - Hides the details of data access (e.g., SQL, EF Core, API).
- Business logic doesn't care how data is fetched/stored.

### Abstract Factory Design Pattern
- Abstract Factory Pattern provides an interface for creating families of related objects without specifying their concrete classes.
- It's like a super factory (a factory of factories).

- Product Interfaces

```csharp
public interface IEmailNotification
{
    void SendEmail(string to, string message);
}
```

```csharp
public interface ISmsNotification
{
    void SendSms(string number, string message);
}
```

```csharp
public interface IPushNotification
{
    void SendPush(string deviceToken, string message);
}
```

- Google Notification Products

```csharp
public class GoogleEmail : IEmailNotification
{
    public void SendEmail(string to, string message)
    {
        Console.WriteLine($"[Google] Sending Email to {to}: {message}");
    }
}
```

```csharp
public class GoogleSms : ISmsNotification
{
    public void SendSms(string number, string message)
    {
        Console.WriteLine($"[Google] Sending SMS to {number}: {message}");
    }
}
```

```csharp
public class GooglePush : IPushNotification
{
    public void SendPush(string deviceToken, string message)
    {
        Console.WriteLine($"[Google] Sending Push to {deviceToken}: {message}");
    }
}
```

- Amazon Notification Products

```csharp
public class AmazonEmail : IEmailNotification
{
    public void SendEmail(string to, string message)
    {
        Console.WriteLine($"[Amazon] Sending Email to {to}: {message}");
    }
}
```

```csharp
public class AmazonSms : ISmsNotification
{
    public void SendSms(string number, string message)
    {
        Console.WriteLine($"[Amazon] Sending SMS to {number}: {message}");
    }
}
```

```csharp
public class AmazonPush : IPushNotification
{
    public void SendPush(string deviceToken, string message)
    {
        Console.WriteLine($"[Amazon] Sending Push to {deviceToken}: {message}");
    }
}
```

- Abstract Factory Interface

```csharp
public interface INotificationFactory
{
    IEmailNotification CreateEmailNotification();
    ISmsNotification CreateSmsNotification();
    IPushNotification CreatePushNotification();
}
```

- Concrete Factories

```csharp
public class GoogleNotificationFactory : INotificationFactory
{
    public IEmailNotification CreateEmailNotification() => new GoogleEmail();
    public ISmsNotification CreateSmsNotification() => new GoogleSms();
    public IPushNotification CreatePushNotification() => new GooglePush();
}
```

```csharp
public class AmazonNotificationFactory : INotificationFactory
{
    public IEmailNotification CreateEmailNotification() => new AmazonEmail();
    public ISmsNotification CreateSmsNotification() => new AmazonSms();
    public IPushNotification CreatePushNotification() => new AmazonPush();
}
```

- Client Code

```csharp
class Program
{
    static void Main(string[] args)
    {
        Console.WriteLine("Choose provider (google/amazon): ");
        string input = Console.ReadLine().ToLower();

        INotificationFactory factory = input switch
        {
            "google" => new GoogleNotificationFactory(),
            "amazon" => new AmazonNotificationFactory(),
            _ => throw new Exception("Unknown provider")
        };

        var email = factory.CreateEmailNotification();
        var sms = factory.CreateSmsNotification();
        var push = factory.CreatePushNotification();

        email.SendEmail("user@example.com", "Welcome to Abstract Factory!");
        sms.SendSms("9876543210", "SMS Notification");
        push.SendPush("deviceToken123", "Push Notification");
    }
}
```

- You can easily switch between Google or Amazon providers.
- Adding a new provider (e.g., Microsoft) is just adding a new factory.

### Onion Pattern
- Onion Architecture (or Onion Design Pattern) is not classified under the traditional GoF (Gang of Four) design pattern categories — Creational, Structural, or Behavioral.
- Instead, it is an architectural pattern, primarily used in enterprise application architecture to promote separation of concerns and maintainability.
- Focuses on layers with dependencies pointing inward, toward the core domain.
- Encourages inversion of control, dependency injection, and clean separation between business logic and infrastructure.
- Often used with Domain-Driven Design (DDD).
- It’s like building an app in layers, like an onion.
- The core (center) is your most important part: your business rules.
- The outer layers are things like databases, UI, APIs – they depend on the core, not the other way around

--- Real analogy

🍕 Real-Life Analogy: Making a Pizza
Imagine you're a pizza shop.
1. Core – The Recipe (Business Rules) - main service class, where logic should be written
You know:
- What a pizza is.
- What ingredients go in it.
This is your Domain Layer.
2. Application – The Chef (Logic)
The chef:
- Takes the recipe.
- Makes the pizza.
This is your Application Layer.
3. Infrastructure – The Oven, Ingredients (External Services)
- Oven: Helps bake pizza.
- Supplier: Provides cheese, veggies.
This is your Infrastructure Layer.
4. UI – Customer Orders (Interface)
- Someone uses a phone app to order the pizza.
This is your User Interface.

Let’s say you want to save and get a burger.

1. Domain Layer – Define the Rule

```csharp
// Burger.cs
public class Burger
{
    public string Name { get; set; }
}
```

```csharp
// IBurgerRepository.cs
public interface IBurgerRepository
{
    void Save(Burger burger);
    Burger Get(string name);
}
```

2. Application Layer – Business Logic

```csharp
// BurgerService.cs
public class BurgerService
{
    private IBurgerRepository _repo;

    public BurgerService(IBurgerRepository repo)
    {
        _repo = repo;
    }

    public void MakeBurger(string name)
    {
        var burger = new Burger { Name = name };
        _repo.Save(burger);
    }

    public Burger GetBurger(string name)
    {
        return _repo.Get(name);
    }
}
```

3. 3. Infrastructure Layer – Where to Save the Burger

```csharp
// InMemoryBurgerRepository.cs
using System.Collections.Generic;
```

```csharp
public class InMemoryBurgerRepository : IBurgerRepository
{
    private List<Burger> burgers = new List<Burger>();

    public void Save(Burger burger)
    {
        burgers.Add(burger);
    }

    public Burger Get(string name)
    {
        return burgers.Find(b => b.Name == name);
    }
}
```

4. UI Layer – Run the App

```csharp
// Program.cs
class Program
{
    static void Main(string[] args)
    {
        var repo = new InMemoryBurgerRepository();
        var service = new BurgerService(repo);

        service.MakeBurger("Cheese Burger");
        var burger = service.GetBurger("Cheese Burger");

        Console.WriteLine("Burger Ready: " + burger.Name);
    }
}
```
