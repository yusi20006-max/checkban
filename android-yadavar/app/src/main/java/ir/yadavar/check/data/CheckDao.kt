package ir.yadavar.check.data

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import ir.yadavar.check.domain.CheckStatus
import kotlinx.coroutines.flow.Flow
import java.time.LocalDate

@Dao
interface CheckDao {
    @Query("SELECT * FROM checks ORDER BY dueDate ASC")
    fun observeAll(): Flow<List<CheckEntity>>

    @Query("SELECT * FROM checks WHERE id = :id")
    suspend fun byId(id: String): CheckEntity?

    @Query("SELECT * FROM checks WHERE status = :status")
    suspend fun byStatus(status: CheckStatus): List<CheckEntity>

    @Query("SELECT * FROM checks WHERE status = 'PENDING' AND dueDate BETWEEN :from AND :to ORDER BY dueDate ASC")
    suspend fun pendingBetween(from: LocalDate, to: LocalDate): List<CheckEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(entity: CheckEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertAll(entities: List<CheckEntity>)

    @Query("DELETE FROM checks WHERE id = :id")
    suspend fun delete(id: String)

    @Query("DELETE FROM checks")
    suspend fun deleteAll()

    @Query("SELECT COUNT(*) FROM checks")
    suspend fun count(): Int
}
