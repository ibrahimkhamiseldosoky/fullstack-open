import { useEffect, useState } from 'react'
import Filter from './components/Filter'
import PersonForm from './components/PersonForm'
import Persons from './components/Persons'
import Notification from './components/Notification'
import personService from './services/persons'

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    personService.getAll().then((initialPersons) => setPersons(initialPersons))
  }, [])

  const notify = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 5000)
  }

  const addPerson = (event) => {
    event.preventDefault()

    const existing = persons.find(
      (person) => person.name.toLowerCase() === newName.toLowerCase()
    )

    if (existing) {
      const replace = window.confirm(
        `${existing.name} is already added to phonebook, replace the old number with a new one?`
      )
      if (!replace) {
        return
      }

      personService
        .update(existing.id, { ...existing, number: newNumber })
        .then((returnedPerson) => {
          setPersons(
            persons.map((person) =>
              person.id === existing.id ? returnedPerson : person
            )
          )
          notify(`Updated the number of ${returnedPerson.name}`)
        })
        .catch((error) => {
          notify(
            error.response?.data?.error ??
              `Information of '${existing.name}' was already removed from server`,
            'error'
          )
          setPersons(persons.filter((person) => person.id !== existing.id))
        })
      return
    }

    personService
      .create({ name: newName, number: newNumber })
      .then((returnedPerson) => {
        setPersons(persons.concat(returnedPerson))
        setNewName('')
        setNewNumber('')
        notify(`Added ${returnedPerson.name}`)
      })
      .catch((error) =>
        notify(
          error.response?.data?.error ?? `Could not add ${newName}`,
          'error'
        )
      )
  }

  const deletePerson = (person) => {
    const confirmed = window.confirm(`Delete ${person.name}?`)
    if (!confirmed) {
      return
    }

    personService
      .remove(person.id)
      .then(() => {
        setPersons(persons.filter((p) => p.id !== person.id))
        notify(`Deleted ${person.name}`)
      })
      .catch(() => {
        notify(
          `Information of '${person.name}' was already removed from server`,
          'error'
        )
        setPersons(persons.filter((p) => p.id !== person.id))
      })
  }

  const personsToShow = filter
    ? persons.filter((person) =>
        person.name.toLowerCase().includes(filter.toLowerCase())
      )
    : persons

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification message={notification?.message} type={notification?.type} />
      <Filter value={filter} onChange={(event) => setFilter(event.target.value)} />
      <h3>Add a new</h3>
      <PersonForm
        onSubmit={addPerson}
        name={newName}
        number={newNumber}
        onNameChange={(event) => setNewName(event.target.value)}
        onNumberChange={(event) => setNewNumber(event.target.value)}
      />
      <h3>Numbers</h3>
      <Persons persons={personsToShow} onDelete={deletePerson} />
    </div>
  )
}

export default App
